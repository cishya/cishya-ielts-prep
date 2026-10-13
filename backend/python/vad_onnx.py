"""
vad_onnx.py — Robust Local CPU Pre-processing using Silero VAD (ONNX Runtime).

Features:
- Fast, lightweight CPU inference via ONNX Runtime (low memory footprint, zero GPU requirements).
- Measures pause durations (milliseconds) and buckets (short <400ms, medium 400-1000ms, long >1000ms).
- Calculates Mean Length of Run (MLR) in milliseconds, seconds, and words per run.
- Crash-proof: Handles silent, empty, or corrupt audio gracefully without throwing unhandled exceptions.
"""

from __future__ import annotations

import io
import logging
import os
import tempfile
from typing import Any

import numpy as np

logger = logging.getLogger("vad_onnx")

# Global singleton for pre-loaded ONNX model to avoid reload latency
_ONNX_VAD_MODEL = None


def get_onnx_vad_model():
    """Lazily load and cache the Silero VAD ONNX model."""
    global _ONNX_VAD_MODEL
    if _ONNX_VAD_MODEL is None:
        try:
            import silero_vad
            _ONNX_VAD_MODEL = silero_vad.load_silero_vad(onnx=True)
            logger.info("Silero VAD ONNX model loaded successfully on CPU.")
        except Exception as exc:
            logger.warning("Failed to load Silero VAD ONNX via silero_vad: %s. Using torch hub fallback.", exc)
            try:
                import torch
                model, _ = torch.hub.load(
                    repo_or_dir="snakers4/silero-vad",
                    model="silero_vad",
                    onnx=True,
                    trust_repo=True,
                )
                _ONNX_VAD_MODEL = model
            except Exception as hub_exc:
                logger.error("Failed to load ONNX VAD from torch.hub: %s", hub_exc)
                _ONNX_VAD_MODEL = None
    return _ONNX_VAD_MODEL


def load_audio_as_16k_mono(audio_bytes: bytes, audio_format: str = "wav") -> tuple[np.ndarray, float]:
    """
    Decodes audio bytes and resamples to 16 kHz mono float32.
    Safe and robust across webm, wav, mp4, ogg, mp3.
    """
    if not audio_bytes or len(audio_bytes) < 44:
        return np.zeros(0, dtype=np.float32), 0.0

    suffix = f".{audio_format.lstrip('.')}" if audio_format else ".wav"
    tmp_path: str | None = None

    try:
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
            tmp.write(audio_bytes)
            tmp_path = tmp.name

        try:
            import soundfile as sf
            data, sr = sf.read(tmp_path, dtype="float32", always_2d=False)
        except Exception:
            try:
                import librosa
                data, sr = librosa.load(tmp_path, sr=None, mono=True, dtype=np.float32)
            except Exception as lib_err:
                logger.warning("Librosa audio decoding failed: %s", lib_err)
                return np.zeros(0, dtype=np.float32), 0.0

        if data.ndim == 2:
            data = data.mean(axis=1)

        target_sr = 16_000
        if sr != target_sr:
            import librosa
            data = librosa.resample(data, orig_sr=sr, target_sr=target_sr)

        duration_sec = float(len(data)) / float(target_sr)
        return data.astype(np.float32), duration_sec

    except Exception as exc:
        logger.warning("Error loading audio buffer: %s", exc)
        return np.zeros(0, dtype=np.float32), 0.0
    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except OSError:
                pass


def compute_speech_runs_and_mlr(
    speech_intervals: list[dict],
    recording_duration_sec: float,
    word_count: int = 0,
) -> dict[str, Any]:
    """
    Computes speech runs, pause durations (in ms), and Mean Length of Run (MLR).
    A 'run' is a continuous burst of speech between pauses.
    """
    if not speech_intervals:
        return {
            "status": "no_speech_detected",
            "speech_intervals": [],
            "pause_intervals": [],
            "pause_durations_ms": [],
            "total_speech_ms": 0.0,
            "total_pause_ms": round(recording_duration_sec * 1000.0, 1),
            "pause_count": 0,
            "short_pauses_count": 0,
            "medium_pauses_count": 0,
            "long_pauses_count": 0,
            "mean_pause_ms": 0.0,
            "longest_pause_ms": round(recording_duration_sec * 1000.0, 1),
            "speech_ratio": 0.0,
            "run_count": 0,
            "run_durations_ms": [],
            "mlr_duration_ms": 0.0,
            "mlr_duration_sec": 0.0,
            "mlr_words": 0.0,
            "longest_run_ms": 0.0,
            "recording_duration_sec": round(recording_duration_sec, 3),
        }

    # 1. Run statistics
    run_durations_ms: list[float] = []
    for sp in speech_intervals:
        dur_ms = round((sp["end"] - sp["start"]) * 1000.0, 1)
        run_durations_ms.append(dur_ms)

    run_count = len(run_durations_ms)
    total_speech_ms = round(sum(run_durations_ms), 1)
    mlr_duration_ms = round(total_speech_ms / max(1, run_count), 1)
    mlr_duration_sec = round(mlr_duration_ms / 1000.0, 2)
    longest_run_ms = round(max(run_durations_ms, default=0.0), 1)

    mlr_words = round(float(word_count) / float(max(1, run_count)), 2) if word_count > 0 else 0.0

    # 2. Derive pause intervals (gaps between speech runs)
    pause_intervals: list[dict] = []
    pause_durations_ms: list[float] = []

    # Initial pause before first speech
    if speech_intervals[0]["start"] > 0.05:
        p_start = 0.0
        p_end = speech_intervals[0]["start"]
        p_dur_ms = round((p_end - p_start) * 1000.0, 1)
        if p_dur_ms >= 50.0:  # ignore micro jitter < 50ms
            pause_intervals.append({"start": p_start, "end": p_end, "duration_ms": p_dur_ms})
            pause_durations_ms.append(p_dur_ms)

    # Inter-run pauses
    for i in range(1, len(speech_intervals)):
        p_start = speech_intervals[i - 1]["end"]
        p_end = speech_intervals[i]["start"]
        p_dur_ms = round((p_end - p_start) * 1000.0, 1)
        if p_dur_ms >= 50.0:
            pause_intervals.append({"start": p_start, "end": p_end, "duration_ms": p_dur_ms})
            pause_durations_ms.append(p_dur_ms)

    # Final pause after last speech
    last_end = speech_intervals[-1]["end"]
    if recording_duration_sec > last_end + 0.05:
        p_dur_ms = round((recording_duration_sec - last_end) * 1000.0, 1)
        if p_dur_ms >= 50.0:
            pause_intervals.append({"start": last_end, "end": recording_duration_sec, "duration_ms": p_dur_ms})
            pause_durations_ms.append(p_dur_ms)

    # Bucket pause durations
    # Short: < 400ms (articulatory / micro hesitation)
    # Medium: 400ms - 1000ms (searching for lexical / grammatical items)
    # Long: > 1000ms (impedes coherence)
    short_count = sum(1 for p in pause_durations_ms if p < 400.0)
    medium_count = sum(1 for p in pause_durations_ms if 400.0 <= p <= 1000.0)
    long_count = sum(1 for p in pause_durations_ms if p > 1000.0)

    total_pause_ms = round(sum(pause_durations_ms), 1)
    mean_pause_ms = round(total_pause_ms / max(1, len(pause_durations_ms)), 1)
    longest_pause_ms = round(max(pause_durations_ms, default=0.0), 1)

    rec_ms = max(1.0, recording_duration_sec * 1000.0)
    speech_ratio = round(total_speech_ms / rec_ms, 3)

    return {
        "status": "ok",
        "speech_intervals": speech_intervals,
        "pause_intervals": pause_intervals,
        "pause_durations_ms": pause_durations_ms,
        "total_speech_ms": total_speech_ms,
        "total_pause_ms": total_pause_ms,
        "pause_count": len(pause_durations_ms),
        "short_pauses_count": short_count,
        "medium_pauses_count": medium_count,
        "long_pauses_count": long_count,
        "mean_pause_ms": mean_pause_ms,
        "longest_pause_ms": longest_pause_ms,
        "speech_ratio": speech_ratio,
        "run_count": run_count,
        "run_durations_ms": run_durations_ms,
        "mlr_duration_ms": mlr_duration_ms,
        "mlr_duration_sec": mlr_duration_sec,
        "mlr_words": mlr_words,
        "longest_run_ms": longest_run_ms,
        "recording_duration_sec": round(recording_duration_sec, 3),
    }


def analyze_audio_vad_onnx(
    audio_bytes: bytes,
    audio_format: str = "wav",
    word_count: int = 0,
    speech_threshold: float = 0.5,
) -> dict[str, Any]:
    """
    Main entry point for local CPU VAD pre-processing using ONNX runtime.
    Crash-proof, executes immediately upon receiving user audio.
    """
    try:
        waveform, duration_sec = load_audio_as_16k_mono(audio_bytes, audio_format)
        if len(waveform) == 0 or duration_sec < 0.1:
            return compute_speech_runs_and_mlr([], duration_sec, word_count)

        model = get_onnx_vad_model()
        if model is None:
            # Fallback heuristic if ONNX model is unavailable
            return _energy_based_vad_fallback(waveform, duration_sec, word_count)

        import torch
        import silero_vad

        audio_tensor = torch.from_numpy(waveform)
        speech_ts = silero_vad.get_speech_timestamps(
            audio_tensor,
            model,
            sampling_rate=16000,
            threshold=speech_threshold,
            min_speech_duration_ms=250,
            min_silence_duration_ms=100,
            return_seconds=False,
        )

        speech_intervals = []
        for ts in speech_ts:
            s_start = round(float(ts["start"]) / 16000.0, 4)
            s_end = round(float(ts["end"]) / 16000.0, 4)
            speech_intervals.append({
                "start": s_start,
                "end": s_end,
                "duration": round(s_end - s_start, 4),
            })

        return compute_speech_runs_and_mlr(speech_intervals, duration_sec, word_count)

    except Exception as exc:
        logger.exception("Unexpected error in analyze_audio_vad_onnx: %s", exc)
        return {
            "status": "error_fallback",
            "error": str(exc),
            "pause_durations_ms": [],
            "total_speech_ms": 0.0,
            "total_pause_ms": 0.0,
            "pause_count": 0,
            "short_pauses_count": 0,
            "medium_pauses_count": 0,
            "long_pauses_count": 0,
            "mean_pause_ms": 0.0,
            "longest_pause_ms": 0.0,
            "speech_ratio": 0.0,
            "run_count": 0,
            "mlr_duration_ms": 0.0,
            "mlr_duration_sec": 0.0,
            "mlr_words": 0.0,
            "longest_run_ms": 0.0,
            "recording_duration_sec": 0.0,
        }


def _energy_based_vad_fallback(waveform: np.ndarray, duration_sec: float, word_count: int) -> dict[str, Any]:
    """Lightweight RMS energy-based fallback when ONNX model fails to load."""
    hop_length = 512
    frame_length = 1024
    if len(waveform) < frame_length:
        return compute_speech_runs_and_mlr([], duration_sec, word_count)

    # Frame-wise RMS
    energy = np.array([
        np.sqrt(np.mean(waveform[i:i + frame_length] ** 2))
        for i in range(0, len(waveform) - frame_length, hop_length)
    ])
    threshold = np.percentile(energy, 35) * 1.5

    is_speech = energy > threshold
    intervals = []
    in_speech = False
    start_frame = 0

    for idx, flag in enumerate(is_speech):
        if flag and not in_speech:
            in_speech = True
            start_frame = idx
        elif not flag and in_speech:
            in_speech = False
            start_s = (start_frame * hop_length) / 16000.0
            end_s = (idx * hop_length) / 16000.0
            if (end_s - start_s) >= 0.2:
                intervals.append({"start": round(start_s, 3), "end": round(end_s, 3), "duration": round(end_s - start_s, 3)})

    if in_speech:
        start_s = (start_frame * hop_length) / 16000.0
        end_s = duration_sec
        if (end_s - start_s) >= 0.2:
            intervals.append({"start": round(start_s, 3), "end": round(end_s, 3), "duration": round(end_s - start_s, 3)})

    return compute_speech_runs_and_mlr(intervals, duration_sec, word_count)
