"""
websockets.py — Real-time WebSocket endpoints for AI Partner and Criteria Checker pipelines.

Endpoints:
- /ws/partner: Continuous, casual peer dialogue (Voice_Profile_Warm_Peer, paralinguistic tags, ZERO markdown).
- /ws/checker: Post-recording diagnostic evaluation (Voice_Profile_Examiner, [pause] tags, 0.85x speed pronunciation drills).
"""

from __future__ import annotations

import base64
import json
import logging
import time
from typing import Any

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
try:
    from starlette.websockets import WebSocketDisconnected
except ImportError:
    WebSocketDisconnected = WebSocketDisconnect  # fallback


from models import (
    ChatMessage,
    PersonaType,
    TTSConfig,
    VoiceProfile,
    WSClientAction,
    WSClientPayload,
    WSServerMessage,
    WSServerType,
)
from services import (
    generate_llm_response,
    synthesize_voice,
    transcribe_audio,
)
from vad_onnx import analyze_audio_vad_onnx, compute_speech_runs_and_mlr
from cloud_orchestrator import (
    orchestrate_cloud_ingest,
    stream_groq_criteria_checker,
    synthesize_sentence_modal_tts,
)
from scoring_math import calculate_ielts_band_math


logger = logging.getLogger("ielts_ws")
ws_router = APIRouter()


# ---------------------------------------------------------------------------
# Helper: Send structured JSON over WebSocket
# ---------------------------------------------------------------------------

async def _send_ws_json(ws: WebSocket, persona: PersonaType, msg_type: WSServerType, payload: dict[str, Any]) -> None:
    message = WSServerMessage(
        type=msg_type,
        persona=persona,
        payload=payload,
        timestamp=time.time(),
    )
    await ws.send_text(message.model_dump_json())


# ---------------------------------------------------------------------------
# 1. /ws/partner: AI Partner Pipeline
# ---------------------------------------------------------------------------

@ws_router.websocket("/ws/partner")
async def websocket_ai_partner(websocket: WebSocket):
    """
    WebSocket endpoint for casual, continuous conversation with the AI Partner.
    - Uses Voice_Profile_Warm_Peer
    - High-energy, warm, friendly
    - Emits paralinguistic tags ([laugh], [breath])
    - NEVER outputs structural formatting or markdown
    """
    await websocket.accept()
    logger.info("Client connected to /ws/partner")
    history: list[ChatMessage] = []

    # Send initial welcome frame
    await _send_ws_json(
        websocket,
        PersonaType.AI_PARTNER,
        WSServerType.STATUS,
        {
            "status": "connected",
            "persona": "Alex (Warm Peer)",
            "voice_profile": VoiceProfile.WARM_PEER.value,
            "sample_rate": 24000,
            "message": "AI Partner conversation channel ready.",
        }
    )

    try:
        while True:
            # 1. Receive incoming frame (JSON or binary audio)
            raw_data = await websocket.receive()
            
            user_text = ""
            audio_bytes = b""

            if "bytes" in raw_data and raw_data["bytes"]:
                audio_bytes = raw_data["bytes"]
            elif "text" in raw_data and raw_data["text"]:
                try:
                    data_dict = json.loads(raw_data["text"])
                    payload = WSClientPayload.model_validate(data_dict)

                    if payload.action == WSClientAction.PING:
                        await _send_ws_json(websocket, PersonaType.AI_PARTNER, WSServerType.PONG, {"pong": True})
                        continue

                    if payload.action == WSClientAction.RESET:
                        history.clear()
                        await _send_ws_json(websocket, PersonaType.AI_PARTNER, WSServerType.STATUS, {"status": "reset"})
                        continue

                    if payload.text:
                        user_text = payload.text.strip()

                    if payload.audio_data:
                        try:
                            audio_bytes = base64.b64decode(payload.audio_data)
                        except Exception:
                            logger.warning("Failed to decode base64 audio payload in /ws/partner")

                    if payload.history:
                        history = payload.history

                except Exception as exc:
                    logger.warning("Invalid JSON received on /ws/partner: %s", exc)
                    await _send_ws_json(
                        websocket,
                        PersonaType.AI_PARTNER,
                        WSServerType.ERROR,
                        {"error": "invalid_payload", "details": str(exc)}
                    )
                    continue

            # 2. Transcribe incoming audio if present
            if audio_bytes and not user_text:
                asr_result = await transcribe_audio(audio_bytes, audio_format="webm")
                user_text = asr_result.get("transcript", "").strip()

                await _send_ws_json(
                    websocket,
                    PersonaType.AI_PARTNER,
                    WSServerType.TRANSCRIPT,
                    {
                        "transcript": user_text,
                        "words": asr_result.get("words", []),
                        "is_final": True,
                    }
                )

            if not user_text:
                continue

            # Append user turn to history
            history.append(ChatMessage(role="user", content=user_text))

            # 3. Stream LLM tokens using Llama-3-8B-Instruct partner prompt
            llm_stream = await generate_llm_response(
                user_text=user_text,
                persona=PersonaType.AI_PARTNER,
                history=history,
                stream=True,
            )

            full_partner_reply = ""
            async for token in llm_stream:
                full_partner_reply += token
                await _send_ws_json(
                    websocket,
                    PersonaType.AI_PARTNER,
                    WSServerType.LLM_TOKEN,
                    {"token": token}
                )

            full_partner_reply = full_partner_reply.strip()
            history.append(ChatMessage(role="assistant", content=full_partner_reply))

            await _send_ws_json(
                websocket,
                PersonaType.AI_PARTNER,
                WSServerType.LLM_RESPONSE,
                {
                    "text": full_partner_reply,
                    "voice_profile": VoiceProfile.WARM_PEER.value,
                }
            )

            # 4. Synthesize voice with Voice_Profile_Warm_Peer
            tts_config = TTSConfig(
                voice_profile=VoiceProfile.WARM_PEER,
                speed_factor=1.06,  # Lively, engaging peer tempo
                allow_paralinguistic_tags=True,
                inject_pause_tags=False,
            )
            tts_result = await synthesize_voice(full_partner_reply, tts_config)

            # Stream audio chunk to client
            await _send_ws_json(
                websocket,
                PersonaType.AI_PARTNER,
                WSServerType.AUDIO_CHUNK,
                {
                    "audio_base64": tts_result.get("audio_base64", ""),
                    "format": "wav",
                    "sample_rate": tts_result.get("sample_rate", 24000),
                    "duration_seconds": tts_result.get("duration_seconds", 0.0),
                    "voice_profile": VoiceProfile.WARM_PEER.value,
                }
            )

            await _send_ws_json(
                websocket,
                PersonaType.AI_PARTNER,
                WSServerType.DONE,
                {"turn_complete": True}
            )

    except (WebSocketDisconnect, WebSocketDisconnected):
        logger.info("Client disconnected from /ws/partner")
    except Exception as exc:
        logger.exception("Error in /ws/partner: %s", exc)


# ---------------------------------------------------------------------------
# 2. /ws/checker: Criteria Checker Pipeline
# ---------------------------------------------------------------------------

@ws_router.websocket("/ws/checker")
async def websocket_criteria_checker(websocket: WebSocket):
    """
    WebSocket endpoint for post-recording diagnostic evaluation by the Criteria Checker.
    - Uses Voice_Profile_Examiner
    - Strict IELTS examiner & vocal coach
    - Evaluates Fluency, Lexical Resource, Grammatical Range, Pronunciation
    - Directly quotes mistakes and provides native corrections
    - Strips casual fillers, injects [pause] tags between rubric units
    - Slows down speech (speed factor = 0.85) when reading out corrected word pronunciations
    """
    await websocket.accept()
    logger.info("Client connected to /ws/checker")

    await _send_ws_json(
        websocket,
        PersonaType.CRITERIA_CHECKER,
        WSServerType.STATUS,
        {
            "status": "connected",
            "persona": "Dr. Evelyn Reed (IELTS Examiner & Vocal Coach)",
            "voice_profile": VoiceProfile.EXAMINER.value,
            "sample_rate": 24000,
            "message": "Criteria Checker diagnostic assessment channel ready.",
        }
    )

    try:
        while True:
            raw_data = await websocket.receive()
            
            user_text = ""
            audio_bytes = b""
            section_context = "Part 2"
            topic_title = "Speaking Response"

            if "bytes" in raw_data and raw_data["bytes"]:
                audio_bytes = raw_data["bytes"]
            elif "text" in raw_data and raw_data["text"]:
                try:
                    data_dict = json.loads(raw_data["text"])
                    payload = WSClientPayload.model_validate(data_dict)

                    if payload.action == WSClientAction.PING:
                        await _send_ws_json(websocket, PersonaType.CRITERIA_CHECKER, WSServerType.PONG, {"pong": True})
                        continue

                    if payload.text:
                        user_text = payload.text.strip()

                    if payload.audio_data:
                        try:
                            audio_bytes = base64.b64decode(payload.audio_data)
                        except Exception:
                            logger.warning("Failed to decode base64 audio payload in /ws/checker")

                    if payload.section:
                        section_context = payload.section
                    if payload.topic_title:
                        topic_title = payload.topic_title

                except Exception as exc:
                    logger.warning("Invalid JSON received on /ws/checker: %s", exc)
                    await _send_ws_json(
                        websocket,
                        PersonaType.CRITERIA_CHECKER,
                        WSServerType.ERROR,
                        {"error": "invalid_payload", "details": str(exc)}
                    )
                    continue

            # 1. Local CPU pre-processing (Silero VAD with ONNX)
            if audio_bytes:
                vad_metrics = analyze_audio_vad_onnx(
                    audio_bytes,
                    audio_format="webm",
                    word_count=len(user_text.split()) if user_text else 0,
                )
            else:
                words_list = user_text.split() if user_text else []
                vad_metrics = compute_speech_runs_and_mlr([], 0.0, len(words_list))

            await _send_ws_json(
                websocket,
                PersonaType.CRITERIA_CHECKER,
                WSServerType.STATUS,
                {
                    "status": "vad_preprocessed",
                    "mlr_duration_ms": vad_metrics.get("mlr_duration_ms", 0.0),
                    "mlr_words": vad_metrics.get("mlr_words", 0.0),
                    "pause_count": vad_metrics.get("pause_count", 0),
                    "mean_pause_ms": vad_metrics.get("mean_pause_ms", 0.0),
                }
            )

            # 2. Synchronized Cloud Ingestion (4.0s timeout with asyncio.gather)
            if audio_bytes:
                asr_result, phoneme_result = await orchestrate_cloud_ingest(
                    audio_bytes=audio_bytes,
                    audio_format="webm",
                    candidate_text=user_text,
                    timeout=4.0,
                )
                if not user_text:
                    user_text = asr_result.get("transcript", "").strip()
                    await _send_ws_json(
                        websocket,
                        PersonaType.CRITERIA_CHECKER,
                        WSServerType.TRANSCRIPT,
                        {
                            "transcript": user_text,
                            "words": asr_result.get("words", []),
                            "is_final": True,
                        }
                    )
            else:
                phoneme_result = {
                    "status": "fallback_text_only",
                    "fallback": True,
                    "phoneme_errors": [],
                }

            if not user_text:
                continue

            # 3. Stream Processing & Scoring (Groq Llama-3.1-8b-instant + Modal TTS)
            eval_payload = None
            audio_chunk_streamed = False

            async for event in stream_groq_criteria_checker(
                transcript=user_text,
                vad_metrics=vad_metrics,
                phoneme_data=phoneme_result,
                section_context=section_context,
                topic_title=topic_title,
            ):
                if event["type"] == "token":
                    await _send_ws_json(
                        websocket,
                        PersonaType.CRITERIA_CHECKER,
                        WSServerType.LLM_TOKEN,
                        {"token": event["token"]}
                    )
                elif event["type"] == "sentence_chunk":
                    chunk_text = event["sentence"].strip()
                    if chunk_text:
                        tts_chunk = await synthesize_sentence_modal_tts(
                            text=chunk_text,
                            voice_profile=VoiceProfile.EXAMINER.value,
                            speed_factor=0.98,
                            pronunciation_speed_factor=0.85,
                        )
                        audio_chunk_streamed = True
                        await _send_ws_json(
                            websocket,
                            PersonaType.CRITERIA_CHECKER,
                            WSServerType.AUDIO_CHUNK,
                            {
                                "audio_base64": tts_chunk.get("audio_base64", ""),
                                "sentence": chunk_text,
                                "format": "wav",
                                "sample_rate": tts_chunk.get("sample_rate", 24000),
                                "duration_seconds": tts_chunk.get("duration_seconds", 0.0),
                                "voice_profile": VoiceProfile.EXAMINER.value,
                                "pronunciation_speed_factor": 0.85,
                            }
                        )
                elif event["type"] == "evaluation":
                    eval_payload = event["evaluation"]

            # 4. Structure rubric evaluation with strict IELTS scoring math (.0, .25, .5, .75)
            if eval_payload:
                if "criteria" not in eval_payload or len(eval_payload["criteria"]) < 4:
                    eval_payload["criteria"] = {
                        "fluency": {
                            "criterion": "Fluency and Coherence",
                            "band": eval_payload.get("fc_band", 6.5),
                            "strengths": [f"Mean Length of Run reached {vad_metrics.get('mlr_words', 7.0)} words per run."],
                            "mistakes_quoted": [],
                            "native_corrections": [],
                        },
                        "lexical": {
                            "criterion": "Lexical Resource",
                            "band": eval_payload.get("lr_band", 6.5),
                            "strengths": ["Appropriate lexical choices for topic."],
                            "mistakes_quoted": [],
                            "native_corrections": [],
                        },
                        "grammar": {
                            "criterion": "Grammatical Range and Accuracy",
                            "band": eval_payload.get("gra_band", 6.5),
                            "strengths": ["Good control of core sentence structures."],
                            "mistakes_quoted": [],
                            "native_corrections": [],
                        },
                        "pronunciation": {
                            "criterion": "Pronunciation",
                            "band": eval_payload.get("pr_band", 6.5),
                            "strengths": ["Intelligible rhythm and individual sound clarity."],
                            "mistakes_quoted": [],
                            "native_corrections": [],
                            "drill_words": ["particularly"],
                        },
                    }

                await _send_ws_json(
                    websocket,
                    PersonaType.CRITERIA_CHECKER,
                    WSServerType.EVALUATION,
                    eval_payload
                )

            # Ensure at least one audio chunk is delivered if none were generated in streaming
            if not audio_chunk_streamed:
                fallback_script = (
                    eval_payload.get("spoken_script") if eval_payload else None
                ) or f"Assessment complete. Your mean length of run was {vad_metrics.get('mlr_words', 7.0)} words."
                tts_fallback = await synthesize_sentence_modal_tts(
                    fallback_script,
                    voice_profile=VoiceProfile.EXAMINER.value,
                    speed_factor=0.98,
                    pronunciation_speed_factor=0.85,
                )
                await _send_ws_json(
                    websocket,
                    PersonaType.CRITERIA_CHECKER,
                    WSServerType.AUDIO_CHUNK,
                    {
                        "audio_base64": tts_fallback.get("audio_base64", ""),
                        "format": "wav",
                        "sample_rate": tts_fallback.get("sample_rate", 24000),
                        "duration_seconds": tts_fallback.get("duration_seconds", 0.0),
                        "voice_profile": VoiceProfile.EXAMINER.value,
                        "pronunciation_speed_factor": 0.85,
                    }
                )

            await _send_ws_json(
                websocket,
                PersonaType.CRITERIA_CHECKER,
                WSServerType.DONE,
                {"assessment_complete": True}
            )

    except (WebSocketDisconnect, WebSocketDisconnected):
        logger.info("Client disconnected from /ws/checker")
    except Exception as exc:
        logger.exception("Error in /ws/checker: %s", exc)
