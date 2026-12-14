# Cishya AI recognition and single-voice repair — v3

Prepared 18 October 2026. For the coding model selected in Antigravity, including the owner's Gemini 3.8 selection. The coding model is not the deployed speech provider.

## Paste this instruction first

> Implement this repair in the existing Cishya IELTS Prep repository. Read this document and the supplied control modules before editing. Diagnose the currently running English-only path, then patch that actual path. Preserve the existing English quality as a comparison baseline, liquid-glass design, account flows, tier enforcement, scoring logic, and character design. Use one selected bilingual speaker profile for all delivered audio; never silently keep separate English and Uzbek voices. Use the supplied tested helpers where compatible; adapt interfaces to the project rather than replacing the whole application. Keep speech recognition, reply generation, and speech synthesis local and free of paid-provider calls on this feature's default path. Do not stop after creating files or updating a prompt. Demonstrate typed Uzbek switching first, then microphone Uzbek switching, then actual Uzbek audio. Record precise limitations rather than claiming an untested voice is flawless. Continue implementation without asking me to restate these requirements.

**The immediate acceptance test:** start in English; say or type “O‘zbek tilida gapiring”; hear a short Uzbek response, using the selected Cishya voice. Then say “Bugun ancha charchadim”; hear an appropriate Uzbek response. An English acknowledgement that says it will speak Uzbek does not pass.

This v3 replaces the uploaded blueprint and the v2 per-language TTS routing path. Do not combine old and new language controllers or keep its old generic-English fallback. The package contains tested control helpers, a runnable local recognition diagnostic adapter, and a single-renderer synthesis contract. It contains no installed model weights or deployed complete voice service.


## Highest-priority v3 repairs

The owner's current symptoms are: Uzbek audio is misunderstood, the reply remains English, and English words inside Uzbek sound like a different person. Treat these as separate measurable defects. Do not call a recognizer a voice or assume changing TTS repairs what the recognizer heard.

**Recognition:** preserve original audio long enough to decode the turn locally. Show the original-language transcript. Use the bounded Uzbek recovery adapter when needed; do not translate Uzbek to English before language control. A displayed transcript that differs from what the user said is a recognition failure, even when the reply is eloquent.

**Reply language:** use the corrected/original transcript and existing v2 explicit-switch controls. A spoken or direct language request overrides a stale English preference. Do not let an incorrect ASR language code override a clear request.

**One person speaking:** remove per-word/per-language voice switching. `segments[].lang` remains a pronunciation annotation. Deliver the complete mixed reply through one locked renderer, checkpoint, authorized speaker reference, and speaker settings. Do not call browser English speech synthesis for short English terms, switch model speakers, or change pitch/rate to disguise a speaker mismatch.

The reference runtime now calls its utterance renderer ONCE with the complete plan, not once for each language span. It rejects an unverified mixed-language profile or a changed renderer receipt. This prevents the documented structural cause of a second voice; actual accent, naturalness, and acoustic identity still require model-level testing.

## What was wrong in the uploaded file

The following are source-level findings in the supplied 1,424-line Markdown file. They explain credible failure paths; the running Cishya implementation was not available to confirm which ones it copied.

| Finding | Source location in uploaded Markdown | Effect | Required repair |
| --- | --- | --- | --- |
| The two-pass apostrophe normalizer turns the O‘/G‘ mark into the generic tutuq mark on its second substitution. | `normalize_uzbek_apostrophes`, around lines 307–313 | The switch detector compares against a different Unicode mark; common commands can fail. | Single-pass normalization; canonical detection form independent of TTS spelling. |
| Exact-phrase command matching omits common requests such as “O‘zbekcha gapir”, “Uzbekcha ayting”, and “Respond in Uzbek”. | `classify_turn_language_intent`, around lines 409–445 | Explicit user instructions may retain the initial English state. | High-precision command layer plus local semantic fallback and a direct conversation-language control. |
| The long written persona policy is never actually included in the backend model request. | `generate_validated_speech_plan`, around lines 1080–1113 | The model receives knowledge and history, but not the required language/identity/output instructions. | Send the real policy on every generation request, with current trusted turn control. |
| Validation checks allowed language values but not whether the reply obeys the controller or is actually in that language. | `SpeechPlan` and its validator, around lines 856–878 | English text or English metadata can be accepted during an Uzbek turn. | Match all control fields; validate content; regenerate once; then return a language-correct error. |
| Both language branches invoke the same Navoiy command with the same Uzbek checkpoint. | `synthesize_segment`, around lines 748–788 | Claimed separate Uzbek/English routing does not exist in that code. | Route by a verified installed adapter and language capability; do not substitute English for failed Uzbek. |
| The specified Navoiy entry point/CLI flags are assumed rather than established. | `navoiy_dir / "inference.py"` and `--emotion warm` | A plausible-looking command can fail before producing any Uzbek audio. | Inspect the downloaded assets and compatible runtime; verify the loader with actual synthesis. |
| The frontend hook contains playback but no microphone capture/ASR implementation. | `useCishyaVoiceSession`, around lines 1181–1331 | The documented audio path is incomplete; existing English-only ASR may still be used. | Trace and repair the actual microphone → multilingual ASR → original transcript path. |
| Reply generation and TTS run inside the same receive loop that must receive interruption controls. | WebSocket `user_turn` branch | Interrupt, pause, or language-change events can wait behind long inference. | Separate receiver/control task from per-turn workers; cancel and discard stale generations. |
| Requested features are labeled `verified_product_core`. | Seed knowledge, around lines 524–586 | The assistant can falsely claim unsupported features. | Replace with provenance and runtime-verified availability records. |
| Every short English term is respelled into approximate Uzbek sounds. | Phonetic bridge and persona rule 5 | It contradicts the requirement to pronounce English words in English. | Protected English spans, a validated multilingual synthesis path, or tested same-speaker phrase synthesis. |
| The timer can lose the last active interval on expiry; expiry is checked only when another message arrives. | `remaining_seconds` and receive loop | Expired sessions may regain time or continue in silence. | Freeze the expired total; run an independent expiry watchdog. |
| Synthesized/sent segments are treated as heard speech. | Backend `spoken_segments.append` | Interrupted or buffered content may contaminate conversation history. | Commit played content using bounded client playback acknowledgements. |

Shared reference audio does not guarantee two checkpoints sound identical. RMS matching is not LUFS matching. Constant fades and fixed pauses cannot guarantee human rhythm. No text prompt can supply missing acoustic language ability.
