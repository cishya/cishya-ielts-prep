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
        import torch  # type: ignore[import-untyped]

        # Silero VAD v5 — loaded from torch.hub (cached after first download)
        model, utils = torch.hub.load(
            repo_or_dir="snakers4/silero-vad",
            model="silero_vad",
            force_reload=False,
            onnx=False,
            verbose=False,
        )
        _state["vad_model"] = model
        # utils is a named-tuple; convert to dict for easier access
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
    title="IELTS Audio Worker",
    description=(
        "Word timestamps (faster-whisper) and speech-activity detection "
        "(Silero VAD) for the CISHYA IELTS assessment platform."
    ),
    version="1.0.0",
    lifespan=lifespan,
)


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
# Dev entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("PORT", 8001))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
