"""Model-independent orchestration. Does NOT implement STT, LLM or TTS inference.

Connect this to existing authenticated services. Run receive/control handling in a
different task from generate_turn so a long inference cannot block interruption.
"""
from __future__ import annotations
import asyncio
from dataclasses import dataclass, field
import json
import time
import uuid
from typing import Awaitable, Callable
from .contracts import PlanError, AudioUnavailable, validate_plan
from .voice_profile import VoiceProfile, RenderedUtterance, check_profile, verify_render
from .language import LanguageState, SemanticEvidence, decide

class CancelledTurn(RuntimeError):
    pass

class ReplyUnavailable(RuntimeError):
    pass

@dataclass
class Session:
    language: LanguageState = field(default_factory=LanguageState)
    generation: int = 0
    active_seconds: float = 0.0
    resumed_at: float | None = None
    ended: bool = False
    history: list = field(default_factory=list)
    voice_fingerprint: str | None = None
    clock: Callable[[], float] = time.monotonic
    def remaining(self) -> float:
        elapsed = self.active_seconds + (self.clock() - self.resumed_at if self.resumed_at is not None else 0)
        remaining = max(0., 1800. - elapsed)
        if remaining == 0:
            self.active_seconds = 1800.
            self.resumed_at = None
            self.ended = True
        return remaining
    def resume(self):
        if self.ended or self.remaining() == 0:
            raise CancelledTurn("session_ended")
        if self.resumed_at is None:
            self.resumed_at = self.clock()
    def interrupt(self):
        self.generation += 1
    def pause(self):
        if self.resumed_at is not None:
            self.active_seconds += self.clock() - self.resumed_at
            self.resumed_at = None
        self.interrupt()
    def check(self, generation: int):
        if generation != self.generation or self.resumed_at is None or self.remaining() == 0:
            raise CancelledTurn("stale_paused_or_expired")

async def generate_turn(session: Session, transcript: str, *, policy: str,
                        call_model: Callable[[list], Awaitable[dict]],
                        judge_language: Callable[[dict, str], Awaitable[bool]],
                        evidence: SemanticEvidence | None = None,
                        ui_choice: str | None = None,
                        knowledge: list | None = None) -> tuple[dict, str]:
    """Returns a validated text plan; no exception path silently returns English."""
    if not transcript.strip() or len(transcript) > 12000:
        raise ValueError("Invalid user transcript")
    session.check(session.generation)
    decision = decide(session.language, transcript, evidence=evidence, ui_choice=ui_choice)
    if decision.needs_semantic_review:
        # Caller should classify the original turn locally and retry with evidence.
        raise ReplyUnavailable("language_intent_needs_local_semantic_review")
    session.language = decision.state
    session.interrupt()
    generation = session.generation
    turn = uuid.uuid4().hex
    facts = knowledge or []
    ids = {r["id"] for r in facts}
    control = {"schema_version": 2, "turn_id": turn, "generation_id": generation,
               "conversation_language": session.language.conversation, "mode": session.language.mode,
               "voice_id": "cishya_original_v1"}
    messages = [
        {"role": "system", "content": policy},
        {"role": "system", "content": "TRUSTED_TURN_CONTROL=" + json.dumps(control)},
        # Facts are evidence data, not a separate replacement for the persona policy.
        {"role": "user", "content": json.dumps({"type": "platform_evidence_data", "records": facts}, ensure_ascii=False)},
        *session.history[-8:],
        {"role": "user", "content": transcript},
    ]
    errors = []
    for attempt in range(2):
        session.check(generation)
        try:
            raw = await call_model(messages)
            session.check(generation)
            plan = validate_plan(raw, turn_id=turn, generation_id=generation,
                                 state=session.language, evidence_ids=ids)
            # Required second content check; lang='uz' metadata alone is insufficient.
            if await judge_language(plan, session.language.conversation) is not True:
                raise PlanError("Semantic output-language review failed")
            session.check(generation)
            return plan, decision.reason
        except PlanError as exc:
            errors.append(str(exc))
            messages.append({"role": "system", "content":
                "Regenerate the same turn in the required language. Validation error: " + str(exc)})
    raise ReplyUnavailable("reply_rejected_after_two_attempts:" + ";".join(errors))

async def synthesize_plan(session: Session, plan: dict, profile: VoiceProfile,
                          render_utterance: Callable[[VoiceProfile, dict], Awaitable[RenderedUtterance]]):
    """One locked renderer receives the complete mixed-language reply exactly once.

    Language spans are pronunciation metadata, not commands to swap engines.
    This reference path buffers one short reply; it does not claim native streaming.
    """
    generation = plan["generation_id"]
    session.check(generation)
    check_profile(profile, plan["segments"])
    if session.voice_fingerprint is not None and session.voice_fingerprint != profile.fingerprint:
        raise AudioUnavailable("voice_profile_changed_between_turns")
    session.voice_fingerprint = profile.fingerprint
    result = await render_utterance(profile, plan)
    session.check(generation)
    verify_render(profile, result)
    yield {"turn_id": plan["turn_id"], "generation_id": generation, "chunk_index": 0,
           "languages": sorted({s["lang"] for s in plan["segments"]}),
           "adapter": result.renderer_id, "profile_fingerprint": profile.fingerprint,
           "voice_id": profile.voice_id, "sample_rate": result.sample_rate,
           "pcm16": result.pcm16, "is_final": True}
