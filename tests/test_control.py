from __future__ import annotations
import asyncio
from dataclasses import replace
import json
from pathlib import Path
import tempfile
import unittest
from cishya_voice.language import LanguageState, SemanticEvidence, canonical, decide, explicit_request
from cishya_voice.normalization import uzbek_tts_text, normalize_segment
from cishya_voice.contracts import (PlanError, AudioUnavailable,
                                    validate_plan, validate_pcm16)
from cishya_voice.runtime import Session, CancelledTurn, ReplyUnavailable, generate_turn, synthesize_plan
from cishya_voice.knowledge import scan, approved_records
from cishya_voice.audio_audit import audit
from cishya_voice.voice_profile import VoiceProfile, check_profile

FIXTURES = Path(__file__).parent / "language_cases.json"

def plan(state=None, turn="t1", gen=1, text=None):
    state = state or LanguageState(conversation="uz")
    text = text or ("Salom! Bugun qanday mashq qilamiz?" if state.conversation == "uz" else "What would you like to discuss today?")
    return {"schema_version": 2, "turn_id": turn, "generation_id": gen,
        "conversation_language": state.conversation, "mode": state.mode,
        "voice_id": "cishya_original_v1", "display_text": text,
        "segments": [{"text": text, "lang": state.conversation, "kind": "chat"}],
        "platform_evidence_ids": []}

class LanguageTests(unittest.TestCase):
    def test_regression_cases(self):
        for item in json.loads(FIXTURES.read_text(encoding="utf-8")):
            with self.subTest(id=item["id"], text=item["text"]):
                state = LanguageState(**item.get("state", {}))
                evidence = SemanticEvidence(**item.get("evidence", {}))
                d = decide(state, item["text"], evidence=evidence)
                self.assertEqual(d.state.conversation, item["expected"])
                if "review" in item:
                    self.assertEqual(d.needs_semantic_review, item["review"])

    def test_all_apostrophes_direct_command(self):
        for mark in "'’‘ʻʼ`ʹˈˊ":
            with self.subTest(mark=mark):
                self.assertEqual(explicit_request(f"O{mark}zbek tilida gapiring"), "uz")

    def test_explicit_beats_lock_and_strict(self):
        d = decide(LanguageState(mode="strict_mock", lock="en"), "O'zbekcha javob bering")
        self.assertEqual(d.state.conversation, "uz")
        self.assertEqual(d.state.mode, "assisted")
        self.assertIsNone(d.state.lock)

    def test_ui_choice_beats_stale_default(self):
        self.assertEqual(decide(LanguageState(lock="en"), "OK", ui_choice="uz").state.conversation, "uz")

    def test_assisted_exception_only_while_awaiting(self):
        state = LanguageState(conversation="uz", mode="assisted", awaiting_practice_answer=True)
        d = decide(state, "I usually study in the evening.")
        self.assertEqual(d.state.conversation, "uz")
        self.assertFalse(d.state.awaiting_practice_answer)
        self.assertEqual(decide(d.state, "I really want to talk about my work.").state.conversation, "en")

    def test_semantic_unknown_and_quotation(self):
        d = decide(LanguageState(), "Universitetdagilar bilan uchrashuvdamiz")
        self.assertTrue(d.needs_semantic_review)
        e = SemanticEvidence(frame="uz", role="conversation", confidence=.95)
        self.assertEqual(decide(LanguageState(), "Universitetdagilar bilan uchrashuvdamiz", evidence=e).state.conversation,"uz")
        e = SemanticEvidence(frame="uz", role="quotation", confidence=.95)
        self.assertEqual(decide(LanguageState(), "Salom bugun", evidence=e).state.conversation,"en")

    def test_invalid_controls(self):
        with self.assertRaises(ValueError): LanguageState(conversation="tr")
        with self.assertRaises(ValueError): SemanticEvidence(frame="tr")
        with self.assertRaises(ValueError): SemanticEvidence(confidence=2)
        with self.assertRaises(ValueError): decide(LanguageState(), "hi", ui_choice="tr")

class NormalizationTests(unittest.TestCase):
    def test_marks_are_distinct_and_idempotent(self):
        for mark in "'’‘ʻʼ`ʹˈˊ":
            result = uzbek_tts_text(f"o{mark}zbek g{mark}oya ma{mark}no san{mark}at")
            self.assertEqual(result, "oʻzbek gʻoya maʼno sanʼat")
            self.assertEqual(uzbek_tts_text(result), result)

    def test_english_unchanged_and_display_unchanged(self):
        seg = {"lang":"en", "text":"Don't say 'I'm' differently."}
        self.assertEqual(normalize_segment(seg),seg["text"])
        self.assertEqual(seg["text"],"Don't say 'I'm' differently.")

    def test_no_guessing_cyrillic_tts(self):
        with self.assertRaises(ValueError): normalize_segment({"lang":"uz", "text":"Салом"})

class PlanTests(unittest.TestCase):
    def validate(self, p):
        return validate_plan(p,turn_id="t1", generation_id=1,state=LanguageState(conversation="uz"))
    def test_valid_uz_and_mixed_plan(self):
        self.validate(plan())
        p = plan()
        p["segments"] = [{"text":"Birinchi savol: ","lang":"uz","kind":"coaching"},
            {"text":"What do you usually do on weekends?","lang":"en","kind":"practice_question"},
            {"text":" Javob bering.","lang":"uz","kind":"coaching"}]
        p["display_text"] = "".join(s["text"] for s in p["segments"])
        self.validate(p)
    def test_all_control_mismatches(self):
        for key,value in {"conversation_language":"en","voice_id":"other","generation_id":0,
                          "turn_id":"old","schema_version":True,"mode":"strict_mock"}.items():
            with self.subTest(key=key):
                p=plan();p[key]=value
                with self.assertRaises(PlanError): self.validate(p)
    def test_english_text_mislabeled_as_uzbek(self):
        with self.assertRaises(PlanError): self.validate(plan(text="What would you like to discuss today?"))
    def test_unmarked_short_english_term(self):
        with self.assertRaises(PlanError): self.validate(plan(text="Bugun vocabulary haqida gaplashamiz."))
    def test_unknown_evidence_and_display(self):
        p=plan();p["platform_evidence_ids"]=["invented"]
        with self.assertRaises(PlanError): self.validate(p)
        p=plan();p["display_text"]+=" "
        with self.assertRaises(PlanError): self.validate(p)
    def test_no_language_evasion(self):
        p=plan();p["segments"][0]["kind"]="quote"
        with self.assertRaises(PlanError): self.validate(p)

class AudioTests(unittest.TestCase):
    def test_wav_audit_uses_actual_header(self):
        import wave
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/"test.wav"
            with wave.open(str(p),"wb") as f:
                f.setnchannels(1);f.setsampwidth(2);f.setframerate(16000);f.writeframes(b"\0\0"*16000)
            result=audit(p)
            self.assertEqual(result["sample_rate_actual"],16000)
            self.assertEqual(result["duration_seconds"],1.)
            self.assertEqual(result["naturalness"],"requires_human_listening")
    def capability(self,lang="en",**kw):
        d=dict(renderer_id="tested_local_adapter",checkpoint_revision="actual_revision",
            reference_sha256="a"*64,settings_sha256="b"*64,languages=(lang,),native_mixed_language_verified=False,
            generated_audio_verified=True,authorized_reference=True,speaker_continuity_reviewed=True)
        return VoiceProfile(**(d|kw))
    def test_no_english_fallback_for_uz(self):
        with self.assertRaises(AudioUnavailable): check_profile(self.capability(),[{"lang":"uz"}])
    def test_reference_and_speaker_required(self):
        for field in ["generated_audio_verified","authorized_reference","speaker_continuity_reviewed"]:
            with self.subTest(field=field):
                with self.assertRaises(AudioUnavailable): check_profile(self.capability("uz",**{field:False}),[{"lang":"uz"}])
    def test_quality_is_separate(self):
        c=self.capability("uz");check_profile(c,[{"lang":"uz"}])
        with self.assertRaises(AudioUnavailable): check_profile(c,[{"lang":"uz"}],premium_required=True)
    def test_payload_validation(self):
        validate_pcm16(b"\x00\x00",24000)
        for pcm,sr in [(b"",24000),(b"x",24000),(b"\0\0",0),(b"\0\0",24000.0)]:
            with self.assertRaises(AudioUnavailable): validate_pcm16(pcm,sr)

class ClockTests(unittest.TestCase):
    def test_pause_expiry_refresh_snapshot(self):
        clock=[0.];s=Session(clock=lambda:clock[0]);s.resume();clock[0]=720
        s.pause();clock[0]=1020;self.assertEqual(s.remaining(),1080)
        s.resume();clock[0]+=1080;self.assertEqual(s.remaining(),0)
        self.assertEqual(s.remaining(),0)  # Old code could resurrect the expired clock.
        with self.assertRaises(CancelledTurn):s.resume()
    def test_generation_invalidates_late_work(self):
        s=Session();s.resume();s.interrupt()
        with self.assertRaises(CancelledTurn):s.check(0)

class RuntimeTests(unittest.IsolatedAsyncioTestCase):
    async def test_policy_sent_and_wrong_language_retried(self):
        s=Session();s.resume();calls=[]
        async def model(messages):
            calls.append(messages.copy())
            ctrl=json.loads(next(m["content"].split("=",1)[1] for m in messages if m["content"].startswith("TRUSTED_TURN_CONTROL=")))
            p=plan(s.language,ctrl["turn_id"],ctrl["generation_id"])
            if len(calls)==1:p["conversation_language"]="en"
            return p
        async def judge(p,l):return True
        p,_=await generate_turn(s,"O'zbekcha javob bering",policy="REAL_PERSONA_POLICY",call_model=model,judge_language=judge)
        self.assertEqual(len(calls),2);self.assertEqual(p["conversation_language"],"uz")
        self.assertEqual(calls[0][0]["content"],"REAL_PERSONA_POLICY")
    async def test_semantic_rejection_never_becomes_english(self):
        s=Session();s.resume()
        async def model(messages):
            c=json.loads(messages[1]["content"].split("=",1)[1]);return plan(s.language,c["turn_id"],c["generation_id"])
        async def judge(p,l):return False
        with self.assertRaises(ReplyUnavailable):
            await generate_turn(s,"O'zbek tilida gapiring",policy="policy",call_model=model,judge_language=judge)
        self.assertEqual(s.language.conversation,"uz")
    async def test_control_can_interrupt_inflight_model(self):
        s=Session();s.resume();started=asyncio.Event();release=asyncio.Event()
        async def model(messages):
            started.set();await release.wait()
            c=json.loads(messages[1]["content"].split("=",1)[1]);return plan(s.language,c["turn_id"],c["generation_id"])
        async def judge(p,l):return True
        task=asyncio.create_task(generate_turn(s,"Bugun charchadim",policy="policy",call_model=model,judge_language=judge))
        await started.wait();s.interrupt();release.set()
        with self.assertRaises(CancelledTurn):await task
    async def test_preflight_blocks_all_audio_if_uz_missing(self):
        s=Session();s.resume();s.generation=1;p=plan();called=[]
        profile=VoiceProfile("one_renderer","revision","a"*64,"b"*64,("en",),False,True,True,True)
        async def synth(cap,seg):called.append(seg);return b"\0\0",24000
        with self.assertRaises(AudioUnavailable):
            async for _ in synthesize_plan(s,p,profile,synth):pass
        self.assertEqual(called,[])

class KnowledgeTests(unittest.TestCase):
    def test_inventory_does_not_verify_features_or_collect_secrets(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);(root/"src").mkdir();(root/"src"/".env").write_text("SECRET=leak")
            (root/"src"/"App.jsx").write_text('const a={path:"/speaking"};\nconst API_KEY="leak";\nconst x="writing";')
            (root/"src"/"secret.js").write_text('const route={path:"/secret-value"};')
            r=scan(root);body=json.dumps(r)
            self.assertNotIn("leak",body);self.assertNotIn("/secret-value",body)
            self.assertIn("/speaking",body);self.assertEqual(r["public_feature_claims"],[])
            self.assertTrue(all(x["status"]=="code_reference_unverified" for x in r["records"]))
    def test_stale_or_unverified_facts_excluded(self):
        r=dict(id="r1",claim_en="A",claim_uz="B",source_path="src/A.jsx",source_sha256="abc",
               verified_at="2026-10-18",test_evidence="test run",status="runtime_verified")
        self.assertEqual(approved_records([r],source_hashes={}),[])
        self.assertEqual(approved_records([r],source_hashes={"src/A.jsx":"abc"}),[r])
        self.assertEqual(approved_records([r|{"status":"planned"}],source_hashes={"src/A.jsx":"abc"}),[])

if __name__ == "__main__":unittest.main()
