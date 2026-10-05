"""
transcribe.py — faster-whisper transcription module for the IELTS audio worker.

Provides word-level timestamps from audio bytes using faster-whisper.
The raw ASR output is preserved — no transcript cleaning is performed.
"""

from __future__ import annotations

import os
import tempfile
import logging
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from faster_whisper import WhisperModel

logger = logging.getLogger(__name__)

# Note on accuracy
_WORD_TIMESTAMP_NOTE = (
    "Word timestamps are approximate. "
    "Repetitions, false starts, and grammatical errors are preserved "
    "where the recogniser detects them."
)


def transcribe_audio(
    audio_bytes: bytes,
    audio_format: str,
    model: "WhisperModel",
    model_name: str,
) -> dict:
    """
    Transcribe *audio_bytes* and return word-level timestamps.

    Parameters
    ----------
    audio_bytes:
        Raw bytes of the audio file.
    audio_format:
        File extension / container format (e.g. ``"webm"``, ``"wav"``).
        Used only for the temp-file suffix so that ffmpeg can detect the
        container format correctly.
    model:
        A pre-loaded :class:`faster_whisper.WhisperModel` instance.
    model_name:
        Human-readable name of the model (e.g. ``"base"``), included in
        the response for caller transparency.

    Returns
    -------
    dict
        See module docstring for the full schema.

    Raises
    ------
    RuntimeError
        If transcription fails for any reason.
    """
    suffix = f".{audio_format.lstrip('.')}"
    tmp_path: str | None = None

    try:
        # Write audio to a temp file so faster-whisper can open it with ffmpeg
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
            tmp.write(audio_bytes)
            tmp_path = tmp.name

        logger.debug("Transcribing temp file: %s (%d bytes)", tmp_path, len(audio_bytes))

        segments, info = model.transcribe(
            tmp_path,
            beam_size=5,
            word_timestamps=True,
            vad_filter=False,  # VAD is handled by the dedicated /vad endpoint
        )

        words: list[dict] = []
        full_transcript_parts: list[str] = []

        for segment in segments:
            if segment.words is None:
                # Shouldn't happen with word_timestamps=True, but guard anyway
                full_transcript_parts.append(segment.text.strip())
                continue

            for w in segment.words:
                word_text = w.word  # may include leading/trailing spaces
                probability = float(w.probability)
                words.append(
                    {
                        "word": word_text,
                        "start": round(float(w.start), 4),
                        "end": round(float(w.end), 4),
                        "probability": round(probability, 4),
                        "uncertain": probability < 0.6,
                    }
                )

            full_transcript_parts.append(segment.text.strip())

        full_transcript = " ".join(full_transcript_parts)
        duration = round(float(info.duration), 4)

        return {
            "words": words,
            "full_transcript": full_transcript,
            "language": info.language,
            "language_probability": round(float(info.language_probability), 4),
            "duration_seconds": duration,
            "model_used": model_name,
            "note": _WORD_TIMESTAMP_NOTE,
        }

    except Exception as exc:
        logger.exception("Transcription failed: %s", exc)
        raise RuntimeError(f"Transcription failed: {exc}") from exc

    finally:
        # Always clean up the temp file, even on error
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
                logger.debug("Removed temp file: %s", tmp_path)
            except OSError as cleanup_err:
                logger.warning("Could not remove temp file %s: %s", tmp_path, cleanup_err)
