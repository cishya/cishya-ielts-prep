"""Strict turn/plan validation and fail-closed local TTS routing."""
from __future__ import annotations
from dataclasses import dataclass
from typing import Any
from .language import LanguageState, lexical_frame

VOICE_ID = "cishya_original_v1"
KINDS = {"chat", "coaching", "practice_question", "quote", "term", "suffix"}

class PlanError(ValueError):
    pass

def validate_plan(raw: Any, *, turn_id: str, generation_id: int, state: LanguageState,
                  evidence_ids: set[str] | None = None) -> dict:
    if not isinstance(raw, dict):
        raise PlanError("Plan must be an object")
    fields = {"schema_version", "turn_id", "generation_id", "conversation_language", "mode",
              "voice_id", "display_text", "segments", "platform_evidence_ids"}
    if set(raw) != fields:
        raise PlanError("Missing or extra plan fields")
    expected = {"schema_version": 2, "turn_id": turn_id, "generation_id": generation_id,
                "conversation_language": state.conversation, "mode": state.mode, "voice_id": VOICE_ID}
    for field, value in expected.items():
        if type(raw[field]) is not type(value) or raw[field] != value:
            raise PlanError(f"Control mismatch: {field}")
    segs, text = raw["segments"], raw["display_text"]
    if not isinstance(text, str) or not 1 <= len(text) <= 2400:
        raise PlanError("Invalid display text length")
    if not isinstance(segs, list) or not 1 <= len(segs) <= 32:
        raise PlanError("Invalid segment count")
    conversational = 0
    for seg in segs:
        if not isinstance(seg, dict) or set(seg) != {"text", "lang", "kind"}:
            raise PlanError("Invalid segment fields")
        if not isinstance(seg["text"], str) or not 1 <= len(seg["text"]) <= 1000 or not seg["text"].strip():
            raise PlanError("Invalid segment text")
        if seg["lang"] not in {"en", "uz"} or seg["kind"] not in KINDS:
            raise PlanError("Invalid segment language/kind")
        if seg["kind"] in {"chat", "coaching"}:
            conversational += 1
            if seg["lang"] != state.conversation:
                raise PlanError("Conversation segment uses wrong language")
        if seg["kind"] == "practice_question" and seg["lang"] != "en":
            raise PlanError("English practice question requires English segment")
        detected = lexical_frame(seg["text"])
        if detected and detected != seg["lang"]:
            raise PlanError("Text language contradicts segment label")
        # English stems must be separate segments, not fake Uzbek phonetic spellings.
        if seg["lang"] == "uz":
            from .language import tokens
            protected = {"speaking", "vocabulary", "pronunciation", "feedback", "fluency",
                         "writing", "reading", "listening", "grammar"}
            if protected.intersection(tokens(seg["text"])):
                raise PlanError("Protected English term left in Uzbek segment")
    if conversational == 0:
        raise PlanError("At least one ordinary conversation/coaching segment is required")
    if "".join(s["text"] for s in segs) != text:
        raise PlanError("Display text is not exact segment concatenation")
    ids = raw["platform_evidence_ids"]
    if not isinstance(ids, list) or any(not isinstance(x, str) for x in ids) or len(ids) > 24:
        raise PlanError("Invalid evidence IDs")
    if set(ids) - (evidence_ids or set()):
        raise PlanError("Unknown or unapproved platform evidence")
    return raw

@dataclass(frozen=True)
class VoiceCapability:
    adapter: str
    language: str
    voice_id: str
    installed: bool
    generated_audio_verified: bool
    reference_authorized: bool
    speaker_match_verified: bool
    # Successful synthesis does not establish human-like naturalness.
    human_quality_approved: bool = False

class AudioUnavailable(RuntimeError):
    pass

def route(capabilities: list[VoiceCapability], lang: str, *, premium_required: bool = False) -> VoiceCapability:
    for c in capabilities:
        if (c.language == lang and c.voice_id == VOICE_ID and c.installed
                and c.generated_audio_verified and c.reference_authorized
                and c.speaker_match_verified and (not premium_required or c.human_quality_approved)):
            return c
    raise AudioUnavailable(f"{lang}_tts_not_ready_for_cishya_voice")

def validate_pcm16(pcm: bytes, sample_rate: int) -> None:
    if type(sample_rate) is not int or not 8000 <= sample_rate <= 96000:
        raise AudioUnavailable("Invalid actual sample rate")
    if not isinstance(pcm, bytes) or len(pcm) == 0 or len(pcm) % 2:
        raise AudioUnavailable("Invalid mono little-endian PCM16 payload")
    if len(pcm) > sample_rate * 2 * 60:
        raise AudioUnavailable("Audio segment exceeds duration limit")
