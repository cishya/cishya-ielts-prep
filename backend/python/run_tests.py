"""
run_tests.py — Standalone test runner using Python standard library.
"""

import asyncio
import json
import os
import sys

# Ensure backend/python is in PYTHONPATH
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from main import app
from models import PersonaType, TTSConfig, VoiceProfile
from prompts import (
    AI_PARTNER_SYSTEM_PROMPT,
    CRITERIA_CHECKER_SYSTEM_PROMPT,
    format_llama3_chat,
    parse_checker_tts_segments,
    parse_partner_tts_segments,
)
from services import (
    generate_llm_response,
    synthesize_voice,
    transcribe_audio,
)

passed = 0
failed = 0

def check(name, condition):
    global passed, failed
    if condition:
        print(f"  [PASS] {name}")
        passed += 1
    else:
        print(f"  [FAIL] {name}")
        failed += 1


async def main():
    print("Running Python Backend Tests for Dual Personas...")

    # 1. Models & Voice Profiles
    config_peer = TTSConfig(voice_profile=VoiceProfile.WARM_PEER, speed_factor=1.06)
    config_examiner = TTSConfig(voice_profile=VoiceProfile.EXAMINER, speed_factor=0.98, pronunciation_speed_factor=0.85)
    check("VoiceProfile.WARM_PEER profile assigned", config_peer.voice_profile == VoiceProfile.WARM_PEER)
    check("VoiceProfile.EXAMINER profile assigned", config_examiner.voice_profile == VoiceProfile.EXAMINER)
    check("Pronunciation speed factor is 0.85", config_examiner.pronunciation_speed_factor == 0.85)

    # 2. AI Partner Prompts & Paralinguistic Tags
    check("AI Partner prompt contains Alex and idioms", "Alex" in AI_PARTNER_SYSTEM_PROMPT and "idioms" in AI_PARTNER_SYSTEM_PROMPT)
    check("AI Partner prompt prohibits markdown formatting", "NEVER use structural markdown" in AI_PARTNER_SYSTEM_PROMPT)

    partner_raw = "[laugh] That sounds fantastic! [breath] What made you decide to take up that hobby?"
    partner_segs = parse_partner_tts_segments(partner_raw, base_speed=1.06)
    check("Partner TTS parsing preserves segments", len(partner_segs) >= 2)
    check("Partner paralinguistic tag detected", any(s.paralinguistic_tag == "[laugh]" for s in partner_segs))

    # 3. Criteria Checker Prompts & 0.85x Pronunciation Tags
    check("Criteria Checker prompt mentions 4 IELTS criteria", "Fluency & Coherence" in CRITERIA_CHECKER_SYSTEM_PROMPT and "Lexical Resource" in CRITERIA_CHECKER_SYSTEM_PROMPT)
    check("Criteria Checker prompt specifies [pause] tags", "[pause]" in CRITERIA_CHECKER_SYSTEM_PROMPT)
    check("Criteria Checker prompt specifies 0.85 speed", "0.85" in CRITERIA_CHECKER_SYSTEM_PROMPT)

    checker_raw = "Let us begin. [pause] Pay attention to [pronounce_slow:particularly]. [pause] Well done."
    checker_segs = parse_checker_tts_segments(checker_raw, base_speed=1.0, slow_speed=0.85)
    check("Checker segments parsed", len(checker_segs) >= 3)
    
    drill_seg = next((s for s in checker_segs if s.is_pronunciation_drill), None)
    check("Pronunciation drill segment found", drill_seg is not None)
    if drill_seg:
        check("Pronunciation drill word is 'particularly'", drill_seg.text == "particularly")
        check("Pronunciation drill speed factor is exactly 0.85", drill_seg.speed_factor == 0.85)

    pause_seg = next((s for s in checker_segs if s.pause_after_ms == 650), None)
    check("Examiner 650ms [pause] injected", pause_seg is not None)

    # 4. Llama 3 Chat Template
    formatted_chat = format_llama3_chat("System rule", [], "User prompt")
    check("Llama 3 system header present", "<|start_header_id|>system<|end_header_id|>" in formatted_chat)
    check("Llama 3 user header present", "<|start_header_id|>user<|end_header_id|>" in formatted_chat)
    check("Llama 3 assistant header present", "<|start_header_id|>assistant<|end_header_id|>" in formatted_chat)

    # 5. Services: transcribe_audio, generate_llm_response, synthesize_voice
    asr = await transcribe_audio(b"sample_test_bytes" * 10)
    check("transcribe_audio returns transcript", len(asr.get("transcript", "")) > 0)
    check("transcribe_audio returns words", len(asr.get("words", [])) > 0)

    res_partner = await generate_llm_response("I love reading books in my free time", PersonaType.AI_PARTNER)
    check("generate_llm_response works for Partner", isinstance(res_partner, str) and len(res_partner) > 10)

    res_checker = await generate_llm_response("My job is very hard and I have no balance", PersonaType.CRITERIA_CHECKER)
    check("generate_llm_response works for Checker", isinstance(res_checker, str) and len(res_checker) > 10)

    tts_partner = await synthesize_voice(res_partner, config_peer)
    check("synthesize_voice works for Partner", len(tts_partner.get("audio_base64", "")) > 0)
    check("synthesize_voice format is wav", tts_partner.get("format") == "wav")

    tts_checker = await synthesize_voice("Focus on [pronounce_slow:schedule]. [pause] Great work.", config_examiner)
    check("synthesize_voice works for Checker", len(tts_checker.get("audio_base64", "")) > 0)
    check("synthesize_voice processed multiple segments", tts_checker.get("segments_processed", 0) >= 2)

    # 6. WebSocket and REST client testing (if starlette testclient available)
    try:
        from starlette.testclient import TestClient
        client = TestClient(app)

        res = client.get("/health")
        check("REST GET /health is 200 OK", res.status_code == 200 and res.json().get("status") == "ok")

        res_p = client.post("/api/partner/chat", json={"text": "Hello Alex!"})
        check("REST POST /api/partner/chat is 200 OK", res_p.status_code == 200 and res_p.json().get("voice_profile") == VoiceProfile.WARM_PEER.value)

        res_c = client.post("/api/checker/evaluate", json={"text": "I think cities should have more parks.", "section": "Part 3"})
        check("REST POST /api/checker/evaluate is 200 OK", res_c.status_code == 200 and res_c.json().get("pronunciation_speed_factor") == 0.85)

        with client.websocket_connect("/ws/partner") as ws:
            f1 = json.loads(ws.receive_text())
            check("WS /ws/partner connects and sends status", f1.get("type") == "status" and f1.get("persona") == "partner")
            ws.send_text(json.dumps({"action": "text_message", "text": "Hi Alex!"}))
            types = set()
            for _ in range(50):
                msg = json.loads(ws.receive_text())
                types.add(msg.get("type"))
                if msg.get("type") == "done":
                    break
            check("WS /ws/partner streams tokens, reply, and audio", "llm_token" in types and "llm_response" in types and "audio_chunk" in types)

        with client.websocket_connect("/ws/checker") as ws:
            f1 = json.loads(ws.receive_text())
            check("WS /ws/checker connects and sends status", f1.get("type") == "status" and f1.get("persona") == "checker")
            ws.send_text(json.dumps({"action": "evaluate_recording", "text": "I find balance difficult.", "section": "Part 2"}))
            types = set()
            eval_payload = None
            for _ in range(50):
                msg = json.loads(ws.receive_text())
                types.add(msg.get("type"))
                if msg.get("type") == "evaluation":
                    eval_payload = msg.get("payload")
                if msg.get("type") == "done":
                    break
            check("WS /ws/checker streams evaluation and audio", "evaluation" in types and "audio_chunk" in types)
            check("WS /ws/checker evaluation contains 4 criteria", eval_payload is not None and "criteria" in eval_payload and len(eval_payload["criteria"]) == 4)

    except Exception as exc:
        print(f"TestClient exception: {exc}")
        check("TestClient run without failure", False)

    print(f"\nResults: {passed} passed, {failed} failed.")
    if failed > 0:
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(main())
