"""One complete reply, one locked renderer/profile. No per-word voice switching."""
from dataclasses import asdict, dataclass
import hashlib
import json
import re
from .contracts import AudioUnavailable, validate_pcm16

@dataclass(frozen=True)
class VoiceProfile:
    renderer_id: str
    checkpoint_revision: str
    reference_sha256: str
    settings_sha256: str
    languages: tuple[str, ...]
    native_mixed_language_verified: bool
    authorized_reference: bool
    generated_audio_verified: bool
    speaker_continuity_reviewed: bool
    human_quality_approved: bool = False
    voice_id: str = "cishya_original_v1"
    def __post_init__(self):
        for flag in (self.native_mixed_language_verified, self.authorized_reference,
                     self.generated_audio_verified, self.speaker_continuity_reviewed,
                     self.human_quality_approved):
            if type(flag) is not bool:
                raise ValueError("Voice verification flags must be actual booleans")
        if not self.renderer_id or not self.checkpoint_revision:
            raise ValueError("Exact renderer/checkpoint required")
        if not self.languages or set(self.languages) - {"en", "uz"}:
            raise ValueError("Unsupported profile languages")
        for value in (self.reference_sha256, self.settings_sha256):
            if not re.fullmatch(r"[0-9a-f]{64}", value):
                raise ValueError("Actual SHA256 identity required")
        if self.voice_id != "cishya_original_v1":
            raise ValueError("Unexpected Cishya voice identity")
    @property
    def fingerprint(self):
        return hashlib.sha256(json.dumps(asdict(self), sort_keys=True).encode()).hexdigest()

def check_profile(profile: VoiceProfile, segments: list[dict], *, premium_required: bool = False):
    if not (profile.authorized_reference and profile.generated_audio_verified and profile.speaker_continuity_reviewed):
        raise AudioUnavailable("single_voice_profile_not_verified")
    if premium_required and not profile.human_quality_approved:
        raise AudioUnavailable("human_voice_quality_not_approved")
    languages = {s["lang"] for s in segments}
    if not languages <= set(profile.languages):
        raise AudioUnavailable("single_voice_profile_missing_language")
    if len(languages) > 1 and not profile.native_mixed_language_verified:
        raise AudioUnavailable("native_code_switch_not_verified_for_locked_voice")

@dataclass(frozen=True)
class RenderedUtterance:
    pcm16: bytes
    sample_rate: int
    profile_fingerprint: str
    renderer_id: str

def verify_render(profile: VoiceProfile, result: RenderedUtterance):
    if result.profile_fingerprint != profile.fingerprint or result.renderer_id != profile.renderer_id:
        raise AudioUnavailable("voice_profile_changed_during_synthesis")
    validate_pcm16(result.pcm16, result.sample_rate)

def audio_cache_key(profile: VoiceProfile, plan: dict):
    # Including profile identity prevents old English-speaker audio crossing profiles.
    payload = {"profile": profile.fingerprint, "segments": plan["segments"], "display_text": plan["display_text"]}
    return hashlib.sha256(json.dumps(payload, sort_keys=True, ensure_ascii=False).encode()).hexdigest()
