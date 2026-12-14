# Cishya AI Local Bilingual Voice Service (FastAPI + WebSocket).
# Binds to 127.0.0.1:8765 by default. Zero paid APIs.
from __future__ import annotations
import asyncio
import base64
import json
import re
import time
import uuid
from pathlib import Path
from typing import Dict, List, Literal, Optional
import httpx
import numpy as np
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, model_validator

from bilingual_normalizer import classify_turn_language_intent
from tts_router import CishyaBilingualTTSRouter, TARGET_SR

HERE = Path(__file__).resolve().parent
MODELS_DIR = HERE / "models"
KB_PATH = HERE / "cishya_platform_kb.json"
OLLAMA_URL = "http://127.0.0.1:11434/api/chat"  # Or local vLLM OpenAI-compatible endpoint
LLM_MODEL = "qwen3:8b"

app = FastAPI(title="Cishya AI Local Bilingual Voice Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

tts_router = CishyaBilingualTTSRouter(models_dir=MODELS_DIR)


class SpeechSegment(BaseModel):
    text: str = Field(..., min_length=1, max_length=600)
    lang: Literal["en", "uz"]
    kind: Literal["chat", "coaching", "practice_question", "quote"] = "chat"


class SpeechPlan(BaseModel):
    schema_version: Literal[1] = 1
    turn_id: str
    conversation_language: Literal["en", "uz"]
    mode: Literal["casual", "ielts_part1_assisted", "ielts_strict_mock"] = "casual"
    voice_id: Literal["cishya_original_v1"] = "cishya_original_v1"
    emotion: Literal["warm", "calm", "happy"] = "warm"
    display_text: str = Field(..., min_length=1, max_length=1200)
    segments: List[SpeechSegment] = Field(..., min_length=1, max_length=8)
    platform_evidence_ids: List[str] = Field(default_factory=list)

    @model_validator(mode="after")
    def verify_display_text_matches_segments(self) -> "SpeechPlan":
        reconstructed = "".join(s.text for s in self.segments)
        if reconstructed.strip() != self.display_text.strip():
            self.display_text = reconstructed
        return self


class SessionState:
    def __init__(self, session_id: str) -> None:
        self.session_id = session_id
        self.max_active_seconds: float = 1800.0  # 30 minutes active time
        self.accumulated_active_seconds: float = 0.0
        self.last_resumed_monotonic: Optional[float] = None
        self.state: Literal["idle", "listening", "transcribing", "thinking", "speaking", "paused", "ended"] = "idle"
        self.conversation_language: Literal["en", "uz"] = "en"
        self.session_mode: Literal["casual", "ielts_part1_assisted", "ielts_strict_mock"] = "casual"
        self.language_locked: bool = False
        self.generation_id: int = 0
        self.cancelled_generations: set[int] = set()
        self.history: List[Dict[str, str]] = []

    def start_or_resume_clock(self) -> None:
        if self.state != "ended" and self.last_resumed_monotonic is None:
            self.last_resumed_monotonic = time.monotonic()

    def pause_clock(self) -> None:
        if self.last_resumed_monotonic is not None:
            self.accumulated_active_seconds += time.monotonic() - self.last_resumed_monotonic
            self.last_resumed_monotonic = None

    def remaining_seconds(self) -> float:
        elapsed = self.accumulated_active_seconds
        if self.last_resumed_monotonic is not None:
            elapsed += time.monotonic() - self.last_resumed_monotonic
        rem = max(0.0, self.max_active_seconds - elapsed)
        if rem <= 0.0:
            self.state = "ended"
            self.last_resumed_monotonic = None
        return rem

    def interrupt_current_generation(self) -> int:
        self.cancelled_generations.add(self.generation_id)
        self.generation_id += 1
        return self.generation_id


SESSIONS: Dict[str, SessionState] = {}


@app.get("/capabilities")
async def get_capabilities() -> dict:
    return {
        "assistant_name": "Cishya AI",
        "deployment_mode": "local",
        "allow_paid_providers": False,
        "allow_external_inference": False,
        "voice_id": "cishya_original_v1",
        "supported_conversation_languages": ["en", "uz"],
        "tts": tts_router.capabilities_status(),
    }


def strip_thinking_and_parse_json(raw_llm_output: str) -> dict:
    # Strips any residual <think>...</think> blocks or markdown fences before JSON parsing.
    cleaned = re.sub(r"<think>[\s\S]*?</think>", "", raw_llm_output).strip()
    cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", cleaned).strip()
    return json.loads(cleaned)


@app.websocket("/ws/session/{session_id}")
async def voice_session_ws(websocket: WebSocket, session_id: str) -> None:
    await websocket.accept()
    session = SESSIONS.get(session_id)
    if session is None:
        session = SessionState(session_id=session_id)
        SESSIONS[session_id] = session

    session.start_or_resume_clock()
    await websocket.send_json({
        "type": "session_state",
        "session_id": session.session_id,
        "state": "listening",
        "conversation_language": session.conversation_language,
        "mode": session.session_mode,
        "remaining_seconds": round(session.remaining_seconds(), 1),
    })

    try:
        while True:
            msg = await websocket.receive_json()
            if session.remaining_seconds() <= 0:
                await websocket.send_json({
                    "type": "session_ended",
                    "reason": "time_limit_1800s_reached",
                    "remaining_seconds": 0,
                })
                break

            msg_type = msg.get("type")

            if msg_type == "interrupt":
                new_gen = session.interrupt_current_generation()
                session.state = "listening"
                await websocket.send_json({
                    "type": "interrupted",
                    "cancelled_up_to_generation": new_gen - 1,
                    "remaining_seconds": round(session.remaining_seconds(), 1),
                })

            elif msg_type == "pause":
                session.interrupt_current_generation()
                session.pause_clock()
                session.state = "paused"
                await websocket.send_json({
                    "type": "session_state",
                    "state": "paused",
                    "remaining_seconds": round(session.remaining_seconds(), 1),
                })

            elif msg_type == "resume":
                session.start_or_resume_clock()
                session.state = "listening"
                await websocket.send_json({
                    "type": "session_state",
                    "state": "listening",
                    "remaining_seconds": round(session.remaining_seconds(), 1),
                })

            elif msg_type == "user_turn":
                turn_id = msg.get("turn_id") or f"turn-{uuid.uuid4().hex[:8]}"
                transcript = (msg.get("transcript") or "").strip()
                if not transcript:
                    continue

                gen_id = session.interrupt_current_generation()

                lower_t = transcript.lower()
                if "part 1" in lower_t or "part bir" in lower_t or "savol bering" in lower_t:
                    session.session_mode = "ielts_part1_assisted"

                target_lang, reason = classify_turn_language_intent(
                    transcript=transcript,
                    current_conversation_language=session.conversation_language,
                    session_mode=session.session_mode,
                    language_locked=session.language_locked,
                )
                session.conversation_language = target_lang
                session.state = "thinking"
                await websocket.send_json({
                    "type": "turn_acknowledged",
                    "turn_id": turn_id,
                    "generation_id": gen_id,
                    "conversation_language": session.conversation_language,
                    "language_reason": reason,
                    "remaining_seconds": round(session.remaining_seconds(), 1),
                })

                plan = await generate_validated_speech_plan(session, turn_id, transcript)
                if gen_id in session.cancelled_generations:
                    continue

                await websocket.send_json({
                    "type": "reply_plan",
                    "generation_id": gen_id,
                    "plan": plan.model_dump(),
                })

                session.state = "speaking"
                spoken_segments: List[str] = []
                for idx, seg in enumerate(plan.segments):
                    if gen_id in session.cancelled_generations or session.remaining_seconds() <= 0:
                        break
                    pcm = await asyncio.to_thread(
                        tts_router.synthesize_segment,
                        seg.text,
                        seg.lang,
                        plan.emotion,
                        lambda: gen_id in session.cancelled_generations,
                    )
                    if gen_id in session.cancelled_generations or pcm.size == 0:
                        continue
                    spoken_segments.append(seg.text)
                    pcm16 = (np.clip(pcm, -1.0, 1.0) * 32767.0).astype(np.int16)
                    await websocket.send_json({
                        "type": "audio_output",
                        "turn_id": turn_id,
                        "generation_id": gen_id,
                        "chunk_index": idx,
                        "sample_rate": TARGET_SR,
                        "pcm16_base64": base64.b64encode(pcm16.tobytes()).decode("ascii"),
                        "is_final": idx == len(plan.segments) - 1,
                    })

                session.history.append({"role": "user", "content": transcript})
                session.history.append({
                    "role": "assistant",
                    "content": "".join(spoken_segments) if spoken_segments else plan.display_text,
                    "interrupted": len(spoken_segments) < len(plan.segments),
                })
                session.state = "listening"

    except WebSocketDisconnect:
        session.pause_clock()
        session.interrupt_current_generation()


async def generate_validated_speech_plan(
    session: SessionState, turn_id: str, user_transcript: str
) -> SpeechPlan:
    # Calls local Qwen3-8B (with thinking disabled) or falls back to grounded blueprint responses
    kb_data = json.loads(KB_PATH.read_text(encoding="utf-8")) if KB_PATH.exists() else {}
    try:
        async with httpx.AsyncClient(timeout=4.0) as client:
            resp = await client.post(
                OLLAMA_URL,
                json={
                    "model": LLM_MODEL,
                    "stream": False,
                    "think": False,  # CRITICAL: Disable Qwen3 reasoning blocks for real-time voice
                    "format": "json",
                    "messages": [
                        {"role": "system", "content": f"PLATFORM_KNOWLEDGE_CONTEXT: {json.dumps(kb_data.get('records', []), ensure_ascii=False)}"},
                        *[{"role": m["role"], "content": m["content"]} for m in session.history[-8:]],
                        {
                            "role": "user",
                            "content": json.dumps({
                                "turn_id": turn_id,
                                "target_conversation_language": session.conversation_language,
                                "session_mode": session.session_mode,
                                "user_transcript": user_transcript,
                            }, ensure_ascii=False),
                        },
                    ],
                },
            )
            if resp.status_code == 200:
                raw_content = resp.json().get("message", {}).get("content", "")
                parsed = strip_thinking_and_parse_json(raw_content)
                return SpeechPlan.model_validate(parsed)
    except Exception:
        pass

    # Grounded fallback matching exact blueprint rules
    lower = user_transcript.lower()
    if session.conversation_language == "uz":
        if session.session_mode == "ielts_part1_assisted" or "part 1" in lower or "savol" in lower:
            return SpeechPlan(
                turn_id=turn_id,
                conversation_language="uz",
                mode="ielts_part1_assisted",
                display_text="Albatta, boshladik! Birinchi savol: What do you like most about your hometown? Bemalol ingliz tilida javob bering.",
                segments=[
                    SpeechSegment(text="Albatta, boshladik! Birinchi savol: ", lang="uz", kind="coaching"),
                    SpeechSegment(text="What do you like most about your hometown?", lang="en", kind="practice_question"),
                    SpeechSegment(text=" Bemalol ingliz tilida javob bering.", lang="uz", kind="coaching"),
                ],
                platform_evidence_ids=["kb-speaking-modes"],
            )
        if "kim" in lower or "kimsiz" in lower:
            return SpeechPlan(
                turn_id=turn_id,
                conversation_language="uz",
                mode="casual",
                display_text="Men Cishya AIman — Cishya platformasidagi suhbat va IELTS speaking mashqlari boʻyicha sunʼiy intellekt yordamchingizman.",
                segments=[
                    SpeechSegment(
                        text="Men Cishya AIman — Cishya platformasidagi suhbat va IELTS speaking mashqlari boʻyicha sunʼiy intellekt yordamchingizman.",
                        lang="uz",
                        kind="chat",
                    )
                ],
                platform_evidence_ids=["kb-identity"],
            )
        return SpeechPlan(
            turn_id=turn_id,
            conversation_language="uz",
            mode="casual",
            display_text="Ishdan keyin charchash tabiiy, shunga qaramay speaking practice qilishga vaqt ajratganingiz juda zoʻr! Yengilroq mavzuda shunchaki suhbatlashamizmi yoki Part 1 savollaridan boshlaymizmi?",
            segments=[
                SpeechSegment(
                    text="Ishdan keyin charchash tabiiy, shunga qaramay speaking practice qilishga vaqt ajratganingiz juda zoʻr! Yengilroq mavzuda shunchaki suhbatlashamizmi yoki Part 1 savollaridan boshlaymizmi?",
                    lang="uz",
                    kind="chat",
                )
            ],
            platform_evidence_ids=["kb-casual-30min"],
        )

    # English defaults
    if "who are you" in lower:
        return SpeechPlan(
            turn_id=turn_id,
            conversation_language="en",
            mode="casual",
            display_text="I'm Cishya AI, your bilingual conversation and IELTS speaking practice partner on Cishya IELTS Prep.",
            segments=[
                SpeechSegment(
                    text="I'm Cishya AI, your bilingual conversation and IELTS speaking practice partner on Cishya IELTS Prep.",
                    lang="en",
                    kind="chat",
                )
            ],
            platform_evidence_ids=["kb-identity"],
        )

    return SpeechPlan(
        turn_id=turn_id,
        conversation_language="en",
        mode=session.session_mode,
        display_text="I'm Cishya AI, your conversation and IELTS practice partner. What would you like to talk about today?",
        segments=[
            SpeechSegment(
                text="I'm Cishya AI, your conversation and IELTS practice partner. What would you like to talk about today?",
                lang="en",
                kind="chat",
            )
        ],
        platform_evidence_ids=["kb-platform-overview"],
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("cishya_voice_service:app", host="127.0.0.1", port=8765, reload=False)
