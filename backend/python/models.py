"""
models.py — Pydantic schemas and data models for dual-persona AI language learning backend.

Personas:
1. "AI Partner": Friendly, native peer for casual continuous conversation.
2. "Criteria Checker": Strict IELTS examiner and vocal coach for diagnostic evaluations.
"""

from __future__ import annotations

from enum import Enum
from typing import Any, List, Optional
from pydantic import BaseModel, Field


class PersonaType(str, Enum):
    AI_PARTNER = "partner"
    CRITERIA_CHECKER = "checker"


class VoiceProfile(str, Enum):
    WARM_PEER = "Voice_Profile_Warm_Peer"
    EXAMINER = "Voice_Profile_Examiner"


# ---------------------------------------------------------------------------
# TTS Configuration & Segments
# ---------------------------------------------------------------------------

class TTSConfig(BaseModel):
    voice_profile: VoiceProfile = Field(
        default=VoiceProfile.WARM_PEER,
        description="Target voice profile reference (Warm Peer vs Examiner)"
    )
    speed_factor: float = Field(
        default=1.0,
        ge=0.5,
        le=2.0,
        description="Base playback speed multiplier"
    )
    pronunciation_speed_factor: float = Field(
        default=0.85,
        ge=0.5,
        le=1.5,
        description="Deliberate reduced speed for pronunciation demonstration words"
    )
    allow_paralinguistic_tags: bool = Field(
        default=True,
        description="Whether to preserve tags like [laugh], [breath] for CosyVoice/XTTS"
    )
    inject_pause_tags: bool = Field(
        default=False,
        description="Whether to inject [pause] tags between rubric evaluation units"
    )
    sample_rate: int = Field(default=24000, description="Target audio sample rate in Hz")


class TTSSegment(BaseModel):
    text: str
    speed_factor: float = 1.0
    pause_after_ms: int = 0
    is_pronunciation_drill: bool = False
    paralinguistic_tag: Optional[str] = None


# ---------------------------------------------------------------------------
# Conversation & Rubric Models
# ---------------------------------------------------------------------------

class ChatMessage(BaseModel):
    role: str = Field(..., description="'user', 'assistant', or 'system'")
    content: str = Field(..., description="Message text content")
    timestamp: Optional[float] = None


class RubricCriterionFeedback(BaseModel):
    criterion: str  # "Fluency", "Lexical Resource", "Grammatical Range", "Pronunciation"
    score_estimate: Optional[float] = None
    strengths: List[str] = Field(default_factory=list)
    mistakes_quoted: List[str] = Field(default_factory=list)
    native_corrections: List[str] = Field(default_factory=list)
    actionable_drill: str = ""


class DiagnosticEvaluation(BaseModel):
    overall_band_estimate: Optional[float] = None
    fluency: RubricCriterionFeedback
    lexical: RubricCriterionFeedback
    grammar: RubricCriterionFeedback
    pronunciation: RubricCriterionFeedback
    spoken_summary: str = Field(
        ...,
        description="Spoken evaluation script formatted for the Examiner voice with [pause] and slow pronunciation drills"
    )
    drill_words: List[str] = Field(
        default_factory=list,
        description="Specific words flagged for slow 0.85x pronunciation coaching"
    )


# ---------------------------------------------------------------------------
# WebSocket Incoming Message Schemas
# ---------------------------------------------------------------------------

class WSClientAction(str, Enum):
    AUDIO_CHUNK = "audio_chunk"
    AUDIO_END = "audio_end"
    TEXT_MESSAGE = "text_message"
    EVALUATE_RECORDING = "evaluate_recording"
    RESET = "reset"
    PING = "ping"


class WSClientPayload(BaseModel):
    action: WSClientAction = Field(..., description="Action type")
    audio_data: Optional[str] = Field(
        None,
        description="Base64-encoded audio chunk or full recording (webm/wav)"
    )
    audio_format: Optional[str] = Field(default="webm", description="'webm', 'wav', etc.")
    text: Optional[str] = Field(None, description="Direct text input if not using audio")
    section: Optional[str] = Field(default="IELTS Speaking", description="Speaking section context")
    topic_title: Optional[str] = Field(None, description="Discussion or cue card topic")
    history: List[ChatMessage] = Field(default_factory=list, description="Recent conversation turns")


# ---------------------------------------------------------------------------
# WebSocket Outgoing Message Schemas
# ---------------------------------------------------------------------------

class WSServerType(str, Enum):
    TRANSCRIPT = "transcript"
    LLM_TOKEN = "llm_token"
    LLM_RESPONSE = "llm_response"
    AUDIO_CHUNK = "audio_chunk"
    EVALUATION = "evaluation"
    STATUS = "status"
    DONE = "done"
    ERROR = "error"
    PONG = "pong"


class WSServerMessage(BaseModel):
    type: WSServerType
    persona: PersonaType
    payload: dict[str, Any] = Field(default_factory=dict)
    timestamp: Optional[float] = None
