"""Local faster-whisper adapter with bounded Uzbek recovery and honest uncertainty.

Unit tests use a fake decoder; real recognition must be evaluated on recordings.
Run: python -m cishya_voice.recognition --model-dir PATH --audio PATH [--hint uz]
"""
from __future__ import annotations
import argparse
from dataclasses import asdict, dataclass
import json
import math
from pathlib import Path
from typing import Callable

@dataclass(frozen=True)
class Candidate:
    id: str
    text: str
    detected_language: str
    language_probability: float
    mean_log_probability: float
    mean_no_speech_probability: float
    max_compression_ratio: float
    forced_language: str | None = None
    def __post_init__(self):
        values = (self.language_probability, self.mean_log_probability,
                  self.mean_no_speech_probability, self.max_compression_ratio)
        if not all(math.isfinite(v) for v in values):
            raise ValueError("Non-finite recognition diagnostics")
        if not 0 <= self.language_probability <= 1 or not 0 <= self.mean_no_speech_probability <= 1:
            raise ValueError("Invalid ASR diagnostic range")
        if self.forced_language not in {None, "uz"}:
            raise ValueError("Only bounded Uzbek recovery is supported")
    @property
    def usable(self):
        # Starting diagnostic thresholds, NOT calibrated correctness guarantees.
        return (bool(self.text.strip()) and math.isfinite(self.mean_log_probability)
                and self.mean_log_probability >= -1.3
                and self.mean_no_speech_probability <= .8
                and self.max_compression_ratio <= 2.4)

@dataclass(frozen=True)
class RecognitionResult:
    candidates: tuple[Candidate, ...]
    selected_id: str | None
    needs_review: bool
    reason: str
    @property
    def transcript(self) -> str | None:
        return next((x.text for x in self.candidates if x.id == self.selected_id), None)

def load_local_model(model_dir: Path, *, device="cpu", compute_type="int8"):
    path = model_dir.resolve()
    # A local tokenizer avoids the runtime's remote tokenizer fallback.
    for filename in ("model.bin", "config.json", "tokenizer.json"):
        if not (path / filename).is_file():
            raise ValueError(f"Incomplete local CTranslate2 model: missing {filename}")
    from faster_whisper import WhisperModel
    model = WhisperModel(str(path), device=device, compute_type=compute_type, local_files_only=True)
    if not model.model.is_multilingual:
        raise ValueError("English-only ASR cannot serve bilingual Cishya")
    return model

def decode(model, audio: Path, *, forced_language: str | None, candidate_id: str) -> Candidate:
    segments, info = model.transcribe(
        str(audio), task="transcribe", language=forced_language,
        multilingual=forced_language is None, beam_size=5, temperature=0.0,
        condition_on_previous_text=False, vad_filter=True,
        vad_parameters={"min_silence_duration_ms": 800, "speech_pad_ms": 250},
        word_timestamps=True,
    )
    # faster-whisper returns a lazy iterator: reading it actually executes decoding.
    rows = list(segments)
    durations = [max(.001, float(s.end) - float(s.start)) for s in rows]
    total = sum(durations)
    def weighted(field, default):
        return sum(float(getattr(s, field, default)) * d for s, d in zip(rows, durations)) / total if total else default
    return Candidate(candidate_id, "".join(s.text for s in rows).strip(), info.language,
        float(info.language_probability), weighted("avg_logprob", -99.),
        weighted("no_speech_prob", 1.), max((float(s.compression_ratio) for s in rows), default=99.), forced_language)

def recognize(model, audio: Path, *, hint: str | None = None, retry_uzbek: bool = False,
              reviewer: Callable[[tuple[Candidate, ...]], str | None] | None = None) -> RecognitionResult:
    """One automatic decode, at most one Uzbek recovery; no translation or rewriting.

    hint is a weak recent input-language hint, NOT the UI/reply language. The
    reviewer must compare uncertainty and transcript meaning locally, or the UI
    must ask the user to correct/confirm. It must never fabricate a new transcript.
    """
    if hint not in {None, "en", "uz"}:
        raise ValueError("Unsupported recognition hint")
    audio = audio.resolve()
    if not audio.is_file() or audio.stat().st_size > 20_000_000:
        raise ValueError("Missing or oversized audio input")
    auto = decode(model, audio, forced_language=None, candidate_id="auto")
    weak = (not auto.usable or auto.detected_language not in {"en", "uz"}
            or auto.language_probability < .6 or auto.mean_log_probability < -1.)
    recovery = retry_uzbek or weak or (hint == "uz" and auto.detected_language != "uz")
    candidates = [auto]
    if recovery and auto.forced_language != "uz":
        candidates.append(decode(model, audio, forced_language="uz", candidate_id="uz_recovery"))
    all_candidates = tuple(candidates)
    viable = tuple(c for c in candidates if c.usable)
    if not viable:
        return RecognitionResult(all_candidates, None, True, "no_reliable_transcript")
    if recovery:
        # Do not compare log-probabilities as calibrated cross-language scores.
        if reviewer is not None:
            chosen = reviewer(all_candidates)
            if chosen in {c.id for c in viable}:
                return RecognitionResult(all_candidates, chosen, False, "local_review_selected_original_candidate")
        return RecognitionResult(all_candidates, None, True, "ambiguous_audio_requires_local_review_or_user_correction")
    return RecognitionResult(all_candidates, auto.id, False, "automatic_original_language_transcription")

def corrected_transcript(text: str) -> str:
    if not isinstance(text, str) or not text.strip() or len(text) > 12000:
        raise ValueError("Invalid corrected transcript")
    return text.strip()  # A real user correction, not an LLM-generated paraphrase.

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--model-dir", type=Path, required=True)
    p.add_argument("--audio", type=Path, required=True)
    p.add_argument("--hint", choices=["en", "uz"])
    p.add_argument("--retry-uzbek", action="store_true")
    p.add_argument("--device", choices=["cpu", "cuda"], default="cpu")
    p.add_argument("--compute-type", default="int8")
    a = p.parse_args()
    model = load_local_model(a.model_dir, device=a.device, compute_type=a.compute_type)
    result = recognize(model, a.audio, hint=a.hint, retry_uzbek=a.retry_uzbek)
    print(json.dumps(asdict(result) | {"transcript": result.transcript}, ensure_ascii=False, indent=2))
