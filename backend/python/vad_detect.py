"""
vad_detect.py — Silero VAD speech-activity detection module.

Detects speech and pause intervals in audio bytes using Silero VAD v5.
All timestamps are on the original recording timeline. Callers are
responsible for excluding examiner speech or preparation-time segments
using known time boundaries.
"""

from __future__ import annotations

import io
import os
import tempfile
import logging
from typing import TYPE_CHECKING

import numpy as np

if TYPE_CHECKING:
    import torch

logger = logging.getLogger(__name__)

# Pause-length buckets (seconds)
_SHORT_PAUSE_MAX = 0.3
_MEDIUM_PAUSE_MAX = 1.0

# Provisional thresholds — not calibrated against IELTS examiner judgements
_DEFAULT_SPEECH_THRESHOLD = 0.5
_DEFAULT_MIN_SPEECH_MS = 250
_DEFAULT_MIN_SILENCE_MS = 100

_VAD_NOTE = (
    "Pause detection uses Silero VAD on the original audio. "
    "Timestamps are on the original recording timeline. "
    "Examiner speech and preparation time must be excluded by the caller "
    "using known time boundaries."
)
_THRESHOLD_NOTE = (
    "Thresholds are provisional. "
    "Not validated against IELTS examiner pause judgements."
)


def _classify_pause(duration: float) -> str:
    """Return ``'short'``, ``'medium'``, or ``'long'`` for a pause duration."""
    if duration < _SHORT_PAUSE_MAX:
        return "short"
    if duration < _MEDIUM_PAUSE_MAX:
        return "medium"
    return "long"


def _load_audio_as_16k_mono(audio_bytes: bytes, audio_format: str) -> tuple[np.ndarray, float]:
    """
    Decode *audio_bytes* and resample to 16 kHz mono float32.

    Returns
    -------
    waveform:
        1-D float32 numpy array, sample values in ``[-1, 1]``.
    duration:
        Recording duration in seconds.
    """
    import soundfile as sf
    import librosa

    suffix = f".{audio_format.lstrip('.')}"
    tmp_path: str | None = None

    try:
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
            tmp.write(audio_bytes)
            tmp_path = tmp.name

        # soundfile handles wav/flac/ogg natively; librosa wraps ffmpeg for the rest
        try:
            data, sr = sf.read(tmp_path, dtype="float32", always_2d=False)
        except Exception:
            # Fall back to librosa (uses ffmpeg / audioread) for webm, mp4, mp3, etc.
            data, sr = librosa.load(tmp_path, sr=None, mono=True, dtype=np.float32)

        # Ensure mono
        if data.ndim == 2:
            data = data.mean(axis=1)

        # Resample to 16 kHz (Silero VAD requirement)
        target_sr = 16_000
        if sr != target_sr:
            data = librosa.resample(data, orig_sr=sr, target_sr=target_sr)

        duration = len(data) / target_sr
        return data.astype(np.float32), duration

    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except OSError as err:
                logger.warning("Could not remove temp file %s: %s", tmp_path, err)


def detect_speech_intervals(
    audio_bytes: bytes,
    audio_format: str,
    vad_model,
    vad_utils: dict,
    speech_threshold: float | None = None,
) -> dict:
    """
    Run Silero VAD on *audio_bytes* and return speech / pause intervals.

    Parameters
    ----------
    audio_bytes:
        Raw bytes of the audio file.
    audio_format:
        File extension / container (e.g. ``"webm"``, ``"wav"``).
    vad_model:
        Pre-loaded Silero VAD model (a ``torch.nn.Module``).
    vad_utils:
        Dict of VAD utilities returned by ``torch.hub.load``:
        must contain ``'get_speech_timestamps'``.
    speech_threshold:
        VAD confidence threshold (0.0–1.0).  Defaults to
        ``VAD_THRESHOLD`` env var → 0.5.

    Returns
    -------
    dict
        See module docstring for the full schema.
    """
    import torch

    if speech_threshold is None:
        speech_threshold = float(os.environ.get("VAD_THRESHOLD", str(_DEFAULT_SPEECH_THRESHOLD)))

    get_speech_timestamps = vad_utils["get_speech_timestamps"]

    # Decode and resample audio
    waveform, recording_duration = _load_audio_as_16k_mono(audio_bytes, audio_format)
    sample_rate = 16_000

    audio_tensor = torch.from_numpy(waveform)

    # Run VAD — returns list of dicts with 'start' and 'end' in *samples*
    raw_timestamps = get_speech_timestamps(
        audio_tensor,
        vad_model,
        threshold=speech_threshold,
        sampling_rate=sample_rate,
        min_speech_duration_ms=_DEFAULT_MIN_SPEECH_MS,
        min_silence_duration_ms=_DEFAULT_MIN_SILENCE_MS,
        return_seconds=False,  # we convert samples → seconds ourselves
    )

    # Convert sample indices to seconds
    speech_intervals: list[dict] = []
    for ts in raw_timestamps:
        start_s = round(ts["start"] / sample_rate, 4)
        end_s = round(ts["end"] / sample_rate, 4)
        speech_intervals.append(
            {
                "start": start_s,
                "end": end_s,
                "duration": round(end_s - start_s, 4),
            }
        )

    # Derive pause intervals from gaps between speech segments
    pause_intervals: list[dict] = []

    # Gap before first speech
    if speech_intervals and speech_intervals[0]["start"] > 0:
        gap_start = 0.0
        gap_end = speech_intervals[0]["start"]
        gap_dur = round(gap_end - gap_start, 4)
        pause_intervals.append(
            {
                "start": gap_start,
                "end": gap_end,
                "duration": gap_dur,
                "type": _classify_pause(gap_dur),
            }
        )

    # Gaps between consecutive speech segments
    for i in range(1, len(speech_intervals)):
        gap_start = speech_intervals[i - 1]["end"]
        gap_end = speech_intervals[i]["start"]
        gap_dur = round(gap_end - gap_start, 4)
        if gap_dur > 0:
            pause_intervals.append(
                {
                    "start": gap_start,
                    "end": gap_end,
                    "duration": gap_dur,
                    "type": _classify_pause(gap_dur),
                }
            )

    # Gap after last speech
    if speech_intervals:
        last_end = speech_intervals[-1]["end"]
        if last_end < recording_duration:
            gap_dur = round(recording_duration - last_end, 4)
            pause_intervals.append(
                {
                    "start": last_end,
                    "end": round(recording_duration, 4),
                    "duration": gap_dur,
                    "type": _classify_pause(gap_dur),
                }
            )

    total_speech = round(sum(s["duration"] for s in speech_intervals), 4)
    total_pause = round(sum(p["duration"] for p in pause_intervals), 4)
    longest_pause = round(max((p["duration"] for p in pause_intervals), default=0.0), 4)

    return {
        "speech_intervals": speech_intervals,
        "pause_intervals": pause_intervals,
        "total_speech_duration": total_speech,
        "total_pause_duration": total_pause,
        "longest_pause": longest_pause,
        "pause_count": len(pause_intervals),
        "recording_duration": round(recording_duration, 4),
        "thresholds": {
            "speech_threshold": speech_threshold,
            "min_speech_duration_ms": _DEFAULT_MIN_SPEECH_MS,
            "min_silence_duration_ms": _DEFAULT_MIN_SILENCE_MS,
            "note": _THRESHOLD_NOTE,
        },
        "note": _VAD_NOTE,
    }
