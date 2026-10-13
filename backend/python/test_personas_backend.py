"""
test_personas_backend.py — Comprehensive tests for the dual-persona FastAPI backend.

Verifies:
1. Pydantic schemas & data models
2. AI Partner pipeline: friendly peer prompts, paralinguistic tags, Voice_Profile_Warm_Peer
3. Criteria Checker pipeline: strict examiner prompts, [pause] injection, 0.85x speed pronunciation drills, Voice_Profile_Examiner
4. Core services: transcribe_audio, generate_llm_response, synthesize_voice
5. WebSocket routes /ws/partner & /ws/checker
6. REST endpoints /api/partner/chat, /api/checker/evaluate, /api/tts/synthesize
"""

import asyncio
import json
import pytest
from fastapi.testclient import TestClient

from main import app
from models import (
    ChatMessage,
    PersonaType,
    TTSConfig,
    VoiceProfile,
    WSClientAction,
)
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


def test_models_and_enums():
    config = TTSConfig(
        voice_profile=VoiceProfile.WARM_PEER,
        speed_factor=1.1,
        pronunciation_speed_factor=0.85
    )
    assert config.voice_profile == VoiceProfile.WARM_PEER
    assert config.pronunciation_speed_factor == 0.85

    examiner_config = TTSConfig(
        voice_profile=VoiceProfile.EXAMINER,
        speed_factor=0.98,
        pronunciation_speed_factor=0.85
    )
    assert examiner_config.voice_profile == VoiceProfile.EXAMINER


def test_ai_partner_prompt_and_tts_parsing():
    assert "Alex" in AI_PARTNER_SYSTEM_PROMPT
    assert "conversational flow" in AI_PARTNER_SYSTEM_PROMPT
    assert "NEVER use structural markdown" in AI_PARTNER_SYSTEM_PROMPT

    raw = "[laugh] Oh definitely! [breath] That sounds like a wonderful experience."
    segments = parse_partner_tts_segments(raw, base_speed=1.06)
    assert len(segments) >= 2
    # Check that paralinguistic tag was recognized
    has_tag = any(s.paralinguistic_tag == "[laugh]" for s in segments)
    assert has_tag


def test_criteria_checker_prompt_and_tts_parsing():
    assert "IELTS Speaking examiner" in CRITERIA_CHECKER_SYSTEM_PROMPT
    assert "[pronounce_slow:word]" in CRITERIA_CHECKER_SYSTEM_PROMPT

    raw_eval = (
        "Let us examine your performance. [pause] "
        "Pay special attention to [pronounce_slow:particularly] in your response. [pause] "
        "Good effort."
    )
    segments = parse_checker_tts_segments(raw_eval, base_speed=1.0, slow_speed=0.85)
    assert len(segments) >= 3

    # Verify that the pronunciation drill segment receives exactly 0.85x speed factor
    drill_seg = next(s for s in segments if s.is_pronunciation_drill)
    assert drill_seg.text == "particularly"
    assert drill_seg.speed_factor == 0.85

    # Verify pause after ms is injected for examiner delivery
    pause_seg = next(s for s in segments if s.pause_after_ms == 650)
    assert pause_seg is not None


def test_llama3_chat_formatting():
    messages = [
        ChatMessage(role="user", content="How do I practice speaking?"),
        ChatMessage(role="assistant", content="Focus on speaking regularly."),
    ]
    formatted = format_llama3_chat("System instruction", messages, "Any tips?")
    assert "<|start_header_id|>system<|end_header_id|>" in formatted
    assert "System instruction" in formatted
    assert "<|start_header_id|>user<|end_header_id|>" in formatted
    assert "Any tips?" in formatted
    assert "<|start_header_id|>assistant<|end_header_id|>" in formatted


@pytest.mark.asyncio
async def test_core_services():
    # 1. transcribe_audio stub / faster-whisper
    asr = await transcribe_audio(b"dummy_audio_bytes_content_for_testing" * 8)
    assert "transcript" in asr
    assert len(asr["transcript"]) > 0

    # 2. generate_llm_response for Partner
    partner_res = await generate_llm_response("I love hiking in the mountains", PersonaType.AI_PARTNER)
    assert isinstance(partner_res, str)
    assert len(partner_res) > 10

    # 3. generate_llm_response for Checker
    checker_res = await generate_llm_response("I think work balance is hard", PersonaType.CRITERIA_CHECKER)
    assert isinstance(checker_res, str)
    assert "IELTS" in checker_res or "Fluency" in checker_res or "pronounce_slow" in checker_res

    # 4. synthesize_voice for Partner
    tts_partner = await synthesize_voice(
        partner_res,
        TTSConfig(voice_profile=VoiceProfile.WARM_PEER, speed_factor=1.05)
    )
    assert "audio_base64" in tts_partner
    assert tts_partner["sample_rate"] == 24000
    assert len(tts_partner["audio_base64"]) > 0

    # 5. synthesize_voice for Checker with 0.85x speed drill
    tts_checker = await synthesize_voice(
        "Watch your pronunciation on [pronounce_slow:schedule]. [pause] Excellent.",
        TTSConfig(voice_profile=VoiceProfile.EXAMINER, speed_factor=0.98, pronunciation_speed_factor=0.85)
    )
    assert "audio_base64" in tts_checker
    assert tts_checker["segments_processed"] >= 2


def test_fastapi_rest_endpoints():
    client = TestClient(app)

    # Health check
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

    # Partner chat REST
    res = client.post("/api/partner/chat", json={"text": "Hello Alex, how are you today?"})
    assert res.status_code == 200
    data = res.json()
    assert data["voice_profile"] == VoiceProfile.WARM_PEER.value
    assert len(data["text"]) > 0
    assert len(data["audio_base64"]) > 0

    # Checker evaluate REST
    res = client.post("/api/checker/evaluate", json={"text": "I like studying technology in school.", "section": "Part 1"})
    assert res.status_code == 200
    data = res.json()
    assert data["voice_profile"] == VoiceProfile.EXAMINER.value
    assert data["pronunciation_speed_factor"] == 0.85
    assert len(data["spoken_evaluation"]) > 0

    # TTS synthesize REST
    res = client.post("/api/tts/synthesize", json={
        "text": "Hello, this is a test.",
        "voice_profile": "Voice_Profile_Examiner",
        "speed_factor": 1.0
    })
    assert res.status_code == 200
    assert len(res.json()["audio_base64"]) > 0


def test_websocket_partner_flow():
    client = TestClient(app)
    with client.websocket_connect("/ws/partner") as ws:
        # Initial status frame
        init_frame = json.loads(ws.receive_text())
        assert init_frame["type"] == "status"
        assert init_frame["persona"] == "partner"
        assert init_frame["payload"]["voice_profile"] == VoiceProfile.WARM_PEER.value

        # Send text message from user
        ws.send_text(json.dumps({
            "action": "text_message",
            "text": "Hi Alex! How do you spend your free weekends?"
        }))

        # Collect responses until done
        received_types = set()
        while True:
            msg = json.loads(ws.receive_text())
            received_types.add(msg["type"])
            if msg["type"] == "done":
                break

        assert "llm_token" in received_types
        assert "llm_response" in received_types
        assert "audio_chunk" in received_types


def test_websocket_checker_flow():
    client = TestClient(app)
    with client.websocket_connect("/ws/checker") as ws:
        # Initial status frame
        init_frame = json.loads(ws.receive_text())
        assert init_frame["type"] == "status"
        assert init_frame["persona"] == "checker"
        assert init_frame["payload"]["voice_profile"] == VoiceProfile.EXAMINER.value

        # Send diagnostic evaluation request
        ws.send_text(json.dumps({
            "action": "evaluate_recording",
            "text": "In my opinion, I think cities should build more parks for citizens.",
            "section": "Part 3"
        }))

        received_types = set()
        evaluation_payload = None
        while True:
            msg = json.loads(ws.receive_text())
            received_types.add(msg["type"])
            if msg["type"] == "evaluation":
                evaluation_payload = msg["payload"]
            if msg["type"] == "done":
                break

        assert "evaluation" in received_types
        assert "audio_chunk" in received_types
        assert evaluation_payload is not None
        assert "criteria" in evaluation_payload
        assert "pronunciation" in evaluation_payload["criteria"]
