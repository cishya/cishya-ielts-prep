"""
transcribe.py — faster-whisper transcription module for the IELTS audio worker.

Provides word-level timestamps, segment uncertainty scoring, and acoustic
signal quality observations in quiet and noisy environments.
All raw ASR output is preserved — no transcript cleaning or hallucinated polishing is performed.
"""

from __future__ import annotations

import logging
import os
import tempfile
from typing import TYPE_CHECKING, Any

import numpy as np

if TYPE_CHECKING:
    from faster_whisper import WhisperModel

logger = logging.getLogger(__name__)

# Note on accuracy & evidence bounds
_WORD_TIMESTAMP_NOTE = (
    "Word timestamps and segment boundaries are approximate. "
    "Repetitions, false starts, and audible grammatical errors are preserved "
    "where the recogniser detects them. Uncertain words are marked for downstream gating."
)


def _analyze_audio_signal(tmp_path: str) -> dict[str, Any]:
    """Inspect raw audio waveform for peak clipping, RMS energy, and noise floor."""
    metrics: dict[str, Any] = {
        "rms": 0.0,
        "peak": 0.0,
        "is_clipping": False,
        "is_low_level": False,
        "ambient_noise_detected": False,
    }
    try:
        import soundfile as sf
        try:
            data, _ = sf.read(tmp_path, dtype="float32", always_2d=False)
        except Exception:
            import librosa
            data, _ = librosa.load(tmp_path, sr=None, mono=True, dtype=np.float32)

        if data.ndim > 1:
            data = data.mean(axis=1)

        if len(data) > 0:
            peak = float(np.max(np.abs(data)))
            rms = float(np.sqrt(np.mean(data**2)))
            metrics["peak"] = round(peak, 4)
            metrics["rms"] = round(rms, 4)
            metrics["is_clipping"] = peak >= 0.985
            metrics["is_low_level"] = rms < 0.008

            # Simple noise floor estimate from 10th percentile energy
            abs_data = np.abs(data)
            p10 = float(np.percentile(abs_data, 10))
            if p10 > 0.03:
                metrics["ambient_noise_detected"] = True
    except Exception as exc:
        logger.debug("Signal analysis non-fatal warning: %s", exc)

    return metrics


def transcribe_audio(
    audio_bytes: bytes,
    audio_format: str,
    model: "WhisperModel",
    model_name: str,
) -> dict[str, Any]:
    """
    Transcribe *audio_bytes* and return word-level timestamps, segment-level
    uncertainty indicators, and acoustic quality observations.
    """
    suffix = f".{audio_format.lstrip('.')}"
    tmp_path: str | None = None

    try:
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
            tmp.write(audio_bytes)
            tmp_path = tmp.name

        logger.debug("Transcribing temp file: %s (%d bytes)", tmp_path, len(audio_bytes))

        # 1. Analyze acoustic properties
        signal_metrics = _analyze_audio_signal(tmp_path)

        # 2. Transcribe with explicit VAD context padding to prevent cutting initial consonants & natural pauses
        transcribe_kwargs = {
            "beam_size": 5,
            "word_timestamps": True,
            "condition_on_previous_text": False,  # Avoid hallucination loops in pauses/noise
            "temperature": 0.0,
        }

        try:
            segments_gen, info = model.transcribe(
                tmp_path,
                vad_filter=True,
                vad_parameters=dict(
                    min_silence_duration_ms=500,
                    speech_pad_ms=400,  # 400ms context padding
                ),
                **transcribe_kwargs,
            )
            segments = list(segments_gen)
        except Exception as vad_err:
            logger.warning("VAD-filtered transcription failed, falling back to unfiltered: %s", vad_err)
            segments_gen, info = model.transcribe(
                tmp_path,
                vad_filter=False,
                **transcribe_kwargs,
            )
            segments = list(segments_gen)

        words: list[dict[str, Any]] = []
        structured_segments: list[dict[str, Any]] = []
        full_transcript_parts: list[str] = []
        quality_observations: list[dict[str, Any]] = []

        # Populate acoustic quality observations
        if signal_metrics.get("is_clipping"):
            quality_observations.append({
                "reason": "clipping_suspected",
                "detector": "peak_meter",
                "measurement": signal_metrics["peak"],
                "unit": "normalized_peak",
                "limitations": ["Audio signal reached digital maximum; possible harmonic distortion."],
            })

        if signal_metrics.get("is_low_level"):
            quality_observations.append({
                "reason": "low_level",
                "detector": "rms_meter",
                "measurement": signal_metrics["rms"],
                "unit": "rms",
                "limitations": ["Input level was unusually soft; speech may have reduced clarity."],
            })

        if signal_metrics.get("ambient_noise_detected"):
            quality_observations.append({
                "reason": "ambient_noise",
                "detector": "noise_floor_estimator",
                "measurement": "elevated",
                "unit": "level_percentile",
                "limitations": ["Continuous background sound detected; valid candidate speech assessed."],
            })

        for seg_idx, segment in enumerate(segments):
            seg_text = segment.text.strip()
            if not seg_text:
                continue

            full_transcript_parts.append(seg_text)

            avg_logprob = float(getattr(segment, "avg_logprob", 0.0))
            no_speech_prob = float(getattr(segment, "no_speech_prob", 0.0))
            seg_uncertain = avg_logprob < -1.1 or no_speech_prob > 0.45

            seg_dict = {
                "id": f"seg-{seg_idx}",
                "start": round(float(segment.start), 4),
                "end": round(float(segment.end), 4),
                "text": seg_text,
                "speaker": "candidate",
                "uncertainty": "uncertain" if seg_uncertain else "clear",
                "avg_logprob": round(avg_logprob, 4),
                "no_speech_prob": round(no_speech_prob, 4),
                "reviewProvenance": "primary_asr",
            }
            structured_segments.append(seg_dict)

            if segment.words is not None:
                for w in segment.words:
                    word_text = w.word
                    prob = float(w.probability)
                    is_uncertain = prob < 0.6 or seg_uncertain
                    words.append({
                        "word": word_text,
                        "start": round(float(w.start), 4),
                        "end": round(float(w.end), 4),
                        "probability": round(prob, 4),
                        "uncertain": is_uncertain,
                    })

        full_transcript = " ".join(full_transcript_parts).strip()
        duration = round(float(info.duration), 4)

        return {
            # Backward-compatible fields
            "words": words,
            "full_transcript": full_transcript,
            "language": info.language,
            "language_probability": round(float(info.language_probability), 4),
            "duration_seconds": duration,
            "model_used": model_name,
            "note": _WORD_TIMESTAMP_NOTE,

            # Extended Versioned Evidence Contract fields
            "schema_version": "2026.2",
            "segments": structured_segments,
            "quality_observations": quality_observations,
            "signal_metrics": signal_metrics,
            "capabilities": {
                "word_timestamps": True,
                "uncertainty_detection": True,
                "acoustic_signal_check": True,
                "timeline_original_aligned": True,
            },
        }

    except Exception as exc:
        logger.exception("Transcription failed: %s", exc)
        raise RuntimeError(f"Transcription failed: {exc}") from exc

    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except OSError as cleanup_err:
                logger.warning("Could not remove temp file %s: %s", tmp_path, cleanup_err)
