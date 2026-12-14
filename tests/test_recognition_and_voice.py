import asyncio
from dataclasses import replace
from pathlib import Path
import tempfile
from types import SimpleNamespace
import unittest
from cishya_voice.recognition import Candidate, decode, recognize, corrected_transcript, load_local_model
from cishya_voice.contracts import AudioUnavailable
from cishya_voice.voice_profile import VoiceProfile, RenderedUtterance, check_profile, verify_render, audio_cache_key
from cishya_voice.runtime import Session, synthesize_plan, CancelledTurn

class FakeModel:
    def __init__(self, rows):self.rows=iter(rows);self.calls=[];self.consumed=0
    def transcribe(self, path, **kwargs):
        self.calls.append(kwargs);text,language,confidence,logp,nospeech=next(self.rows)
        def stream():
            self.consumed+=1
            yield SimpleNamespace(text=text,start=0,end=2,avg_logprob=logp,no_speech_prob=nospeech,compression_ratio=1.)
        return stream(),SimpleNamespace(language=language,language_probability=confidence)

class RecognitionTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.audio=Path(self.tmp.name)/"audio.wav";self.audio.write_bytes(b"test input")
    def tearDown(self):self.tmp.cleanup()
    def test_original_language_task_and_lazy_iterator_consumed(self):
        m=FakeModel([("Bugun charchadim","uz",.9,-.2,.01)])
        result=recognize(m,self.audio)
        self.assertEqual(result.transcript,"Bugun charchadim");self.assertEqual(m.consumed,1)
        self.assertEqual(m.calls[0]["task"],"transcribe");self.assertIsNone(m.calls[0]["language"])
        self.assertTrue(m.calls[0]["multilingual"])
    def test_wrong_detected_language_gets_uzbek_recovery(self):
        m=FakeModel([("uncertain","tr",.4,-1.1,.1),("Bugun charchadim","uz",1.,-.4,.1)])
        result=recognize(m,self.audio,reviewer=lambda cs:"uz_recovery")
        self.assertEqual(result.transcript,"Bugun charchadim");self.assertEqual(len(m.calls),2)
        self.assertEqual(m.calls[1]["language"],"uz");self.assertFalse(m.calls[1]["multilingual"])
    def test_recent_uzbek_hint_does_not_silently_overwrite_english(self):
        m=FakeModel([("I am tired","en",.95,-.2,.01),("Men charchadim","uz",1.,-.4,.01)])
        r=recognize(m,self.audio,hint="uz")
        self.assertIsNone(r.transcript);self.assertTrue(r.needs_review)
    def test_strong_clean_english_remains_english_without_forced_uzbek(self):
        m=FakeModel([("I usually study at night.","en",.95,-.2,.01)])
        r=recognize(m,self.audio);self.assertEqual(r.selected_id,"auto");self.assertEqual(len(m.calls),1)
    def test_silence_cannot_become_a_confident_reply(self):
        m=FakeModel([("Thank you","en",.2,-2.,.98),("Rahmat","uz",1.,-2.,.95)])
        r=recognize(m,self.audio,reviewer=lambda cs:"uz_recovery")
        self.assertTrue(r.needs_review);self.assertIsNone(r.transcript)
    def test_reviewer_cannot_invent_text_or_choose_unknown_candidate(self):
        m=FakeModel([("hmm","en",.2,-.4,.2),("Salom","uz",1.,-.3,.1)])
        r=recognize(m,self.audio,reviewer=lambda cs:"invented")
        self.assertTrue(r.needs_review)
    def test_manual_recovery_is_bounded(self):
        m=FakeModel([("Hello","en",.9,-.1,.01),("Salom","uz",1.,-.2,.01)])
        recognize(m,self.audio,retry_uzbek=True);self.assertEqual(len(m.calls),2)
    def test_corrected_text_is_user_text_not_a_translation(self):
        self.assertEqual(corrected_transcript("  O'zbekcha gapiring.  "),"O'zbekcha gapiring.")
        with self.assertRaises(ValueError):corrected_transcript("")
    def test_missing_local_model_does_not_download_something(self):
        with self.assertRaises(ValueError):load_local_model(Path(self.tmp.name))
    def test_invalid_diagnostics_are_rejected(self):
        with self.assertRaises(ValueError):Candidate("x","x","uz",float("nan"),-.2,.1,1.)

def profile():return VoiceProfile("locked_renderer","pinned_revision","a"*64,"b"*64,("en","uz"),True,True,True,True)
def mixed_plan():return {"turn_id":"t1","generation_id":1,"display_text":"Bugun vocabulary haqida gaplashamiz.",
    "segments":[{"text":"Bugun ","lang":"uz","kind":"chat"},{"text":"vocabulary","lang":"en","kind":"term"},{"text":" haqida gaplashamiz.","lang":"uz","kind":"chat"}]}

class ProfileTests(unittest.TestCase):
    def test_string_false_cannot_approve_a_voice(self):
        with self.assertRaises(ValueError):replace(profile(),native_mixed_language_verified="false")
    def test_mixed_speech_requires_verified_native_support(self):
        with self.assertRaises(AudioUnavailable):check_profile(replace(profile(),native_mixed_language_verified=False),mixed_plan()["segments"])
    def test_same_public_name_does_not_hide_another_renderer(self):
        p=profile();r=RenderedUtterance(b"\0\0",24000,p.fingerprint,"different_renderer")
        with self.assertRaises(AudioUnavailable):verify_render(p,r)
    def test_checkpoint_reference_and_settings_are_identity(self):
        p=profile()
        for field,value in [("checkpoint_revision","other"),("reference_sha256","c"*64),("settings_sha256","d"*64)]:
            other=replace(p,**{field:value});self.assertNotEqual(other.fingerprint,p.fingerprint)
            self.assertNotEqual(audio_cache_key(p,mixed_plan()),audio_cache_key(other,mixed_plan()))
    def test_profile_receipt_mismatch_fails(self):
        with self.assertRaises(AudioUnavailable):verify_render(profile(),RenderedUtterance(b"\0\0",24000,"x","locked_renderer"))
    def test_unverified_reference_or_speaker_not_allowed(self):
        for field in ["authorized_reference","generated_audio_verified","speaker_continuity_reviewed"]:
            with self.assertRaises(AudioUnavailable):check_profile(replace(profile(),**{field:False}),mixed_plan()["segments"])

class WholeReplyTests(unittest.IsolatedAsyncioTestCase):
    async def test_session_language_switch_cannot_change_voice_profile(self):
        s=Session();s.resume();s.generation=1;calls=[]
        async def render(p,plan):
            calls.append(p.fingerprint);return RenderedUtterance(b"\0\0",24000,p.fingerprint,p.renderer_id)
        async for _ in synthesize_plan(s,mixed_plan(),profile(),render):pass
        changed=replace(profile(),settings_sha256="e"*64)
        with self.assertRaises(AudioUnavailable):
            async for _ in synthesize_plan(s,mixed_plan(),changed,render):pass
        self.assertEqual(len(calls),1)
    async def test_mixed_reply_is_one_render_not_three_different_voices(self):
        s=Session();s.resume();s.generation=1;p=profile();calls=[]
        async def render(prof,plan):
            calls.append(plan);return RenderedUtterance(b"\0\0",24000,prof.fingerprint,prof.renderer_id)
        chunks=[x async for x in synthesize_plan(s,mixed_plan(),p,render)]
        self.assertEqual(len(calls),1);self.assertEqual(len(calls[0]["segments"]),3)
        self.assertEqual(len(chunks),1);self.assertEqual(chunks[0]["languages"],["en","uz"])
    async def test_no_call_when_mixed_language_support_is_unverified(self):
        s=Session();s.resume();s.generation=1;calls=[]
        async def render(p,plan):calls.append(plan)
        with self.assertRaises(AudioUnavailable):
            async for _ in synthesize_plan(s,mixed_plan(),replace(profile(),native_mixed_language_verified=False),render):pass
        self.assertEqual(calls,[])
    async def test_interrupt_during_render_cannot_return_stale_audio(self):
        s=Session();s.resume();s.generation=1
        async def render(p,plan):
            s.interrupt();return RenderedUtterance(b"\0\0",24000,p.fingerprint,p.renderer_id)
        with self.assertRaises(CancelledTurn):
            async for _ in synthesize_plan(s,mixed_plan(),profile(),render):pass
