"""
main.py — FastAPI entry point for the IELTS audio processing worker.

Endpoints
---------
GET  /health      — service liveness + model-load status
POST /transcribe  — word-level timestamps via faster-whisper
POST /vad         — speech/pause intervals via Silero VAD
"""

from __future__ import annotations

import logging
import os
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.responses import JSONResponse

logger = logging.getLogger("ielts_worker")
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s  %(message)s",
)

# ---------------------------------------------------------------------------
# Model state — populated in the lifespan hook
# ---------------------------------------------------------------------------

_state: dict[str, Any] = {
    # faster-whisper
    "whisper_model": None,
    "whisper_model_name": None,
    "whisper_error": None,
    # Silero VAD
    "vad_model": None,
    "vad_utils": None,
    "vad_error": None,
}

SUPPORTED_FORMATS = {"webm", "mp4", "ogg", "wav", "mp3", "aac", "flac"}


# ---------------------------------------------------------------------------
# Lifespan — load models once at startup
# ---------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load ML models before the server starts accepting requests."""
    _load_whisper()
    _load_vad()
    yield
    # Nothing to clean up — models are released when the process exits


def _load_whisper() -> None:
    model_size = os.environ.get("WHISPER_MODEL", "base")
    logger.info("Loading faster-whisper model: %s …", model_size)
    try:
        from faster_whisper import WhisperModel  # type: ignore[import-untyped]

        model = WhisperModel(model_size, device="auto", compute_type="auto")
        _state["whisper_model"] = model
        _state["whisper_model_name"] = model_size
        logger.info("faster-whisper model loaded (%s).", model_size)
    except ImportError as exc:
        msg = (
            "faster-whisper is not installed. "
            "Run: pip install faster-whisper torch"
        )
        logger.error(msg)
        _state["whisper_error"] = msg
    except Exception as exc:  # noqa: BLE001
        msg = f"Failed to load faster-whisper model '{model_size}': {exc}"
        logger.exception(msg)
        _state["whisper_error"] = msg


def _load_vad() -> None:
    logger.info("Loading Silero VAD model …")
    try:
        try:
            import silero_vad
            model = silero_vad.load_silero_vad(onnx=True)
            _state["vad_model"] = model
            _state["vad_utils"] = {
                "get_speech_timestamps": silero_vad.get_speech_timestamps,
            }
            logger.info("Silero VAD ONNX model loaded directly.")
            return
        except Exception as pkg_err:
            logger.debug("Direct silero_vad load skipped: %s", pkg_err)

        import torch  # type: ignore[import-untyped]

        # Silero VAD v5 — loaded from torch.hub with trust_repo=True
        model, utils = torch.hub.load(
            repo_or_dir="snakers4/silero-vad",
            model="silero_vad",
            force_reload=False,
            onnx=True,
            trust_repo=True,
            verbose=False,
        )
        _state["vad_model"] = model
        _state["vad_utils"] = {
            "get_speech_timestamps": utils.get_speech_timestamps,
        }
        logger.info("Silero VAD model loaded.")
    except ImportError:
        msg = (
            "torch / silero-vad is not installed. "
            "Run: pip install torch silero-vad"
        )
        logger.error(msg)
        _state["vad_error"] = msg
    except Exception as exc:  # noqa: BLE001
        msg = f"Failed to load Silero VAD model: {exc}"
        logger.exception(msg)
        _state["vad_error"] = msg


# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------

app = FastAPI(
    title="IELTS Audio Worker & Dual-Persona AI Backend",
    description=(
        "Dual-persona AI language learning orchestrator:\n"
        "- /ws/partner: Casual continuous dialogue (Voice_Profile_Warm_Peer, paralinguistic tags)\n"
        "- /ws/checker: Post-recording diagnostic evaluation (Voice_Profile_Examiner, [pause] tags, 0.85x slow pronunciation)\n"
        "- /transcribe & /vad: Word timestamps & Silero speech activity detection"
    ),
    version="2.0.0",
    lifespan=lifespan,
)

from fastapi.middleware.cors import CORSMiddleware
from ws_routes import ws_router
from models import PersonaType, TTSConfig, VoiceProfile
from services import generate_llm_response, synthesize_voice, transcribe_audio
from scoring_math import calculate_ielts_band_math
from vad_onnx import analyze_audio_vad_onnx, compute_speech_runs_and_mlr


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ws_router)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _require_whisper() -> Any:
    """Return the loaded WhisperModel or raise 503."""
    if _state["whisper_model"] is None:
        error = _state["whisper_error"] or "Whisper model is not loaded."
        raise HTTPException(
            status_code=503,
            detail={
                "error": "faster-whisper model unavailable",
                "reason": error,
                "fix": "pip install faster-whisper torch && restart the service",
            },
        )
    return _state["whisper_model"]


def _require_vad() -> tuple[Any, dict]:
    """Return (vad_model, vad_utils) or raise 503."""
    if _state["vad_model"] is None:
        error = _state["vad_error"] or "Silero VAD model is not loaded."
        raise HTTPException(
            status_code=503,
            detail={
                "error": "Silero VAD model unavailable",
                "reason": error,
                "fix": "pip install torch silero-vad && restart the service",
            },
        )
    return _state["vad_model"], _state["vad_utils"]


def _resolve_format(upload: UploadFile, fmt_override: str | None) -> str:
    """
    Determine the audio container format from the override, content-type,
    or filename extension — in that order.
    """
    if fmt_override:
        return fmt_override.lower().lstrip(".")

    ct = (upload.content_type or "").lower()
    _ct_map = {
        "audio/webm": "webm",
        "video/webm": "webm",
        "audio/mp4": "mp4",
        "video/mp4": "mp4",
        "audio/ogg": "ogg",
        "audio/wav": "wav",
        "audio/x-wav": "wav",
        "audio/wave": "wav",
        "audio/mpeg": "mp3",
        "audio/mp3": "mp3",
        "audio/aac": "aac",
        "audio/x-aac": "aac",
        "audio/flac": "flac",
        "audio/x-flac": "flac",
    }
    for prefix, ext in _ct_map.items():
        if ct.startswith(prefix):
            return ext

    filename = upload.filename or ""
    if "." in filename:
        return filename.rsplit(".", 1)[-1].lower()

    # Default — ffmpeg can usually sniff the format anyway
    return "webm"


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.get("/health", summary="Service health and model status")
async def health() -> JSONResponse:
    """
    Return the service liveness status and whether each model is loaded.

    Always returns HTTP 200 — callers can inspect ``whisper_ready`` and
    ``vad_ready`` to decide whether to attempt inference.
    """
    return JSONResponse(
        {
            "status": "ok",
            "whisper_ready": _state["whisper_model"] is not None,
            "whisper_model": _state["whisper_model_name"],
            "whisper_error": _state["whisper_error"],
            "vad_ready": _state["vad_model"] is not None,
            "vad_error": _state["vad_error"],
        }
    )


@app.post("/transcribe", summary="Transcribe audio and return word timestamps")
async def transcribe(
    file: UploadFile = File(..., description="Audio file to transcribe."),
    format: str | None = Form(
        default=None,
        description=(
            "Audio format override (e.g. 'webm', 'wav'). "
            "Inferred from content-type or filename when omitted."
        ),
    ),
) -> JSONResponse:
    """
    Transcribe *file* using faster-whisper and return word-level timestamps.

    The raw ASR output is returned unchanged — repetitions, false starts,
    and grammatical errors are preserved.
    """
    model = _require_whisper()
    model_name: str = _state["whisper_model_name"]

    audio_format = _resolve_format(file, format)
    if audio_format not in SUPPORTED_FORMATS:
        raise HTTPException(
            status_code=422,
            detail=f"Unsupported format '{audio_format}'. Supported: {sorted(SUPPORTED_FORMATS)}",
        )

    audio_bytes = await file.read()
    if not audio_bytes:
        raise HTTPException(status_code=422, detail="Uploaded file is empty.")

    from transcribe import transcribe_audio  # local import keeps startup fast

    try:
        result = transcribe_audio(
            audio_bytes=audio_bytes,
            audio_format=audio_format,
            model=model,
            model_name=model_name,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    return JSONResponse(result)


@app.post("/vad", summary="Detect speech and pause intervals")
async def vad(
    file: UploadFile = File(..., description="Audio file to analyse."),
    format: str | None = Form(
        default=None,
        description=(
            "Audio format override (e.g. 'webm', 'wav'). "
            "Inferred from content-type or filename when omitted."
        ),
    ),
    threshold: float | None = Form(
        default=None,
        description="VAD speech confidence threshold (0.0–1.0). Overrides VAD_THRESHOLD env var.",
    ),
) -> JSONResponse:
    """
    Run Silero VAD on *file* and return speech + pause intervals.

    Timestamps are on the original recording timeline.  The caller is
    responsible for masking out known examiner-speech or preparation-time
    windows before interpreting pause statistics.
    """
    vad_model, vad_utils = _require_vad()

    audio_format = _resolve_format(file, format)
    if audio_format not in SUPPORTED_FORMATS:
        raise HTTPException(
            status_code=422,
            detail=f"Unsupported format '{audio_format}'. Supported: {sorted(SUPPORTED_FORMATS)}",
        )

    audio_bytes = await file.read()
    if not audio_bytes:
        raise HTTPException(status_code=422, detail="Uploaded file is empty.")

    from vad_detect import detect_speech_intervals  # local import

    try:
        result = detect_speech_intervals(
            audio_bytes=audio_bytes,
            audio_format=audio_format,
            vad_model=vad_model,
            vad_utils=vad_utils,
            speech_threshold=threshold,
        )
    except Exception as exc:  # noqa: BLE001
        logger.exception("VAD detection failed: %s", exc)
        raise HTTPException(status_code=500, detail=f"VAD detection failed: {exc}") from exc

    return JSONResponse(result)


# ---------------------------------------------------------------------------
# REST Endpoints (for HTTP clients and Express integration)
# ---------------------------------------------------------------------------

@app.post("/api/partner/chat", summary="AI Partner conversation turn (REST)")
async def partner_chat(payload: dict) -> JSONResponse:
    user_text = payload.get("text", "")
    history_raw = payload.get("history", [])
    history = [ChatMessage(role=m.get("role", "user"), content=m.get("content", "")) for m in history_raw] if history_raw else []

    reply = await generate_llm_response(
        user_text=user_text,
        persona=PersonaType.AI_PARTNER,
        history=history,
        stream=False,
    )
    tts_config = TTSConfig(
        voice_profile=VoiceProfile.WARM_PEER,
        speed_factor=1.06,
        allow_paralinguistic_tags=True,
    )
    tts_res = await synthesize_voice(reply, tts_config)
    return JSONResponse({
        "text": reply,
        "voice_profile": VoiceProfile.WARM_PEER.value,
        "audio_base64": tts_res.get("audio_base64", ""),
        "duration_seconds": tts_res.get("duration_seconds", 0.0),
        "format": "wav",
    })


@app.post("/api/checker/evaluate", summary="Criteria Checker diagnostic evaluation (REST)")
async def checker_evaluate(payload: dict) -> JSONResponse:
    import base64
    user_text = payload.get("text", "")
    audio_b64 = payload.get("audio_base64")
    section = payload.get("section", "Part 2")
    vad_metrics = {}

    if audio_b64 and not user_text:
        try:
            audio_bytes = base64.b64decode(audio_b64)
            vad_metrics = analyze_audio_vad_onnx(audio_bytes, audio_format=payload.get("format", "webm"))
            asr = await transcribe_audio(audio_bytes, audio_format=payload.get("format", "webm"))
            user_text = asr.get("transcript", "")
        except Exception as exc:
            logger.warning("Failed to decode audio in checker_evaluate: %s", exc)

    reply = await generate_llm_response(
        user_text=user_text,
        persona=PersonaType.CRITERIA_CHECKER,
        section_context=section,
        stream=False,
    )

    # Compute strict IELTS band scoring math (.0, .25, .5, .75)
    scoring = calculate_ielts_band_math(fc=6.5, lr=6.5, gra=6.0, pr=6.5)

    tts_config = TTSConfig(
        voice_profile=VoiceProfile.EXAMINER,
        speed_factor=0.98,
        pronunciation_speed_factor=0.85,
        allow_paralinguistic_tags=False,
        inject_pause_tags=True,
    )
    tts_res = await synthesize_voice(reply, tts_config)
    return JSONResponse({
        "transcript": user_text,
        "spoken_evaluation": reply,
        "voice_profile": VoiceProfile.EXAMINER.value,
        "pronunciation_speed_factor": 0.85,
        "audio_base64": tts_res.get("audio_base64", ""),
        "duration_seconds": tts_res.get("duration_seconds", 0.0),
        "format": "wav",
        "quarter_band": scoring["quarter_band"],
        "quarter_band_formatted": scoring["quarter_band_formatted"],
        "official_band": scoring["official_band"],
        "scoring_math": scoring,
        "vad_metrics": vad_metrics,
    })


@app.post("/api/tts/synthesize", summary="Synthesize speech with dual voice profiles")
async def tts_synthesize_endpoint(payload: dict) -> JSONResponse:
    text = payload.get("text", "")
    profile_str = payload.get("voice_profile", VoiceProfile.WARM_PEER.value)
    speed = float(payload.get("speed_factor", 1.0))
    profile = VoiceProfile.EXAMINER if "examiner" in profile_str.lower() else VoiceProfile.WARM_PEER
    tts_config = TTSConfig(
        voice_profile=profile,
        speed_factor=speed,
        pronunciation_speed_factor=0.85,
        allow_paralinguistic_tags=(profile == VoiceProfile.WARM_PEER),
        inject_pause_tags=(profile == VoiceProfile.EXAMINER),
    )
    tts_res = await synthesize_voice(text, tts_config)
    return JSONResponse(tts_res)


# ---------------------------------------------------------------------------
# Dev entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("PORT", 8001))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
