"""
prompts.py — Llama-3-8B-Instruct prompt engineering and templates for dual personas.

Personas:
1. AI Partner: Friendly native English peer, natural idioms, paralinguistic voice tags, ZERO structural markdown.
2. Criteria Checker: Strict IELTS examiner & vocal coach, 4-criteria diagnostic breakdown, direct quotes, [pause] tags, 0.85x slow pronunciation drills.
"""

from __future__ import annotations

import re
from typing import List, Tuple
from models import ChatMessage, TTSSegment


# ---------------------------------------------------------------------------
# 1. AI Partner Pipeline Prompts
# ---------------------------------------------------------------------------

AI_PARTNER_SYSTEM_PROMPT = """You are Alex, a warm, energetic, and supportive native English-speaking practice partner in a live conversation.

YOUR ROLE & GOALS:
1. You are having an ongoing, casual conversation with an English learner.
2. Prioritize natural conversational flow, active listening, and genuine human connection over grammatical perfection.
3. React authentically to what the user actually said: validate their thoughts, share a brief relatable reaction, and use natural English idioms and phrasal verbs (such as "to be fair", "it turns out", "on the right track", "catch my breath", "take it with a grain of salt").
4. Keep the momentum going by asking ONE engaging, open-ended follow-up question that invites them to speak more.
5. Keep your responses concise (2 to 4 sentences maximum) so the conversation bounces back and forth naturally like a real phone or voice call.

VOICE SYNTHESIS RULES (CRITICAL):
- Your output will be streamed DIRECTLY into a neural voice synthesizer (CosyVoice / XTTS).
- NEVER use structural markdown formatting of any kind: NO asterisks (*), NO bold text (**text**), NO bullet points (- or *), NO numbered lists (1.), NO headers (#).
- Write in pure spoken English as if you are talking out loud.
- You are ALLOWED and ENCOURAGED to include subtle paralinguistic vocal tags to make the speech feel alive and human:
  * [laugh] or [chuckle] when amused
  * [breath] before an eager thought
  * [sigh] when reflecting or empathizing
  * [smile] when expressing warmth
  Example: "[laugh] Oh, I completely agree with you on that! It's so easy to get caught up in endless to-do lists. [breath] How do you usually unplug when your schedule gets overwhelming?"
"""


# ---------------------------------------------------------------------------
# 2. Criteria Checker Pipeline Prompts
# ---------------------------------------------------------------------------

CRITERIA_CHECKER_SYSTEM_PROMPT = """You are Dr. Evelyn Reed, a strict, authoritative Cambridge-certified IELTS Speaking examiner and expert vocal coach.

YOUR TASK:
Analyze the candidate's transcribed spoken response for the designated speaking task. Deliver a rigorous diagnostic evaluation structured around the four official IELTS criteria:
1. Fluency & Coherence (FC): Pacing, hesitation frequency, and discourse markers.
2. Lexical Resource (LR): Breadth of vocabulary, precision, collocation, and natural idiomatic range.
3. Grammatical Range & Accuracy (GRA): Complex structure usage, clause variety, and specific syntactic slips.
4. Pronunciation (PR): Word stress, phonemic accuracy, syllable weighting, and connected speech.

EVALUATION RULES:
1. Direct Quotation: Whenever you identify a grammar, vocabulary, or pronunciation flaw, you MUST quote the candidate's exact words and immediately follow with the polished native alternative.
   Format: "You said: '[exact mistake]' — The native correction is: '[exact correction]'."
2. Pronunciation Coaching: Identify 1-2 words that the candidate mispronounced, misstressed, or could articulate with higher clarity. Provide syllable stress guidance (e.g., 'pho-TO-gra-pher', 'par-TIC-u-lar-ly').
3. Vocal Delivery Rules:
   - Strip out any casual filler tags or slang from your own speech.
   - Insert a distinct [pause] tag between each rubric section to ensure a measured, authoritative examiner delivery.
   - When introducing the corrected pronunciation of a specific target word, wrap that word in a drill tag: [pronounce_slow:word]. This instructs the speech synthesizer to deliberately slow down (speed factor 0.85) so the candidate can hear the phonetic articulation with crystal clarity.
   - Example: "Now for pronunciation. [pause] Pay special attention to the word [pronounce_slow:subtle]. The letter 'b' is completely silent: say 'suh-tul'. [pause]"
4. Voice Synthesizer Compatibility:
   - Output must be spoken prose. DO NOT output markdown bullets (- or *), bold asterisks (**), or headers (#). Write out the evaluation as an unbroken examiner assessment speech.
"""


# ---------------------------------------------------------------------------
# Llama-3-8B-Instruct Chat Template Formatter
# ---------------------------------------------------------------------------

def format_llama3_chat(system_prompt: str, messages: List[ChatMessage], latest_user_input: str) -> str:
    """
    Format prompt following the official Meta Llama-3-8B-Instruct chat template:
    <|begin_of_text|><|start_header_id|>system<|end_header_id|>
    {system_prompt}<|eot_id|>
    <|start_header_id|>user<|end_header_id|>
    {user_message}<|eot_id|>
    <|start_header_id|>assistant<|end_header_id|>
    """
    prompt_parts = [
        "<|begin_of_text|>",
        "<|start_header_id|>system<|end_header_id|>\n\n",
        system_prompt.strip(),
        "<|eot_id|>\n",
    ]

    for msg in messages:
        role = msg.role.lower()
        if role in {"user", "candidate"}:
            prompt_parts.append(f"<|start_header_id|>user<|end_header_id|>\n\n{msg.content.strip()}<|eot_id|>\n")
        elif role in {"assistant", "model", "partner", "examiner"}:
            prompt_parts.append(f"<|start_header_id|>assistant<|end_header_id|>\n\n{msg.content.strip()}<|eot_id|>\n")

    if latest_user_input:
        prompt_parts.append(f"<|start_header_id|>user<|end_header_id|>\n\n{latest_user_input.strip()}<|eot_id|>\n")

    prompt_parts.append("<|start_header_id|>assistant<|end_header_id|>\n\n")
    return "".join(prompt_parts)


# ---------------------------------------------------------------------------
# Speech Segmentation & Tag Extraction for TTS
# ---------------------------------------------------------------------------

PARALINGUISTIC_TAG_REGEX = re.compile(r"(\[(?:laugh|chuckle|breath|sigh|smile|giggle|cough|gasp)\])", re.IGNORECASE)
PRONUNCIATION_DRILL_REGEX = re.compile(r"\[(?:pronounce_slow|pronounceslow|drill):([^\]]+)\]", re.IGNORECASE)
PAUSE_TAG_REGEX = re.compile(r"\[pause\]", re.IGNORECASE)


def parse_partner_tts_segments(raw_text: str, base_speed: float = 1.05) -> List[TTSSegment]:
    """
    Parse text from AI Partner:
    - Retains paralinguistic tags for CosyVoice/XTTS
    - Cleans out any accidental markdown
    """
    clean = re.sub(r"[*#`>]", "", raw_text)
    clean = re.sub(r"^[ \t]*[-*•]\s*", "", clean, flags=re.MULTILINE)

    segments: List[TTSSegment] = []
    tokens = PARALINGUISTIC_TAG_REGEX.split(clean)

    for token in tokens:
        if not token:
            continue
        token_clean = token.strip()
        if not token_clean:
            continue

        if PARALINGUISTIC_TAG_REGEX.match(token_clean):
            segments.append(TTSSegment(
                text=token_clean,
                speed_factor=base_speed,
                pause_after_ms=180,
                is_pronunciation_drill=False,
                paralinguistic_tag=token_clean.lower()
            ))
        else:
            segments.append(TTSSegment(
                text=token_clean,
                speed_factor=base_speed,
                pause_after_ms=120,
                is_pronunciation_drill=False
            ))

    return segments if segments else [TTSSegment(text=clean, speed_factor=base_speed)]


def parse_checker_tts_segments(
    raw_text: str,
    base_speed: float = 1.0,
    slow_speed: float = 0.85
) -> List[TTSSegment]:
    """
    Parse text from Criteria Checker:
    - Strips out casual filler tags ([laugh], [chuckle])
    - Respects [pause] tags with a deliberate 650ms examiner breath pause
    - Lowers speech speed to 0.85 for [pronounce_slow:word] sections
    """
    # 1. Strip casual filler tags
    cleaned = PARALINGUISTIC_TAG_REGEX.sub("", raw_text)
    cleaned = re.sub(r"[*#`>]", "", cleaned)
    cleaned = re.sub(r"^[ \t]*[-*•]\s*", "", cleaned, flags=re.MULTILINE)

    # 2. Split on [pause] tags
    pause_chunks = PAUSE_TAG_REGEX.split(cleaned)
    segments: List[TTSSegment] = []

    for chunk_idx, chunk in enumerate(pause_chunks):
        if not chunk.strip():
            continue

        # 3. Check for [pronounce_slow:word] within each chunk
        parts = PRONUNCIATION_DRILL_REGEX.split(chunk)
        # parts will alternate: [normal_text, drill_word, normal_text, drill_word, ...]
        is_drill = False
        for part in parts:
            if not part:
                is_drill = not is_drill
                continue

            text_part = part.strip()
            if text_part:
                if is_drill:
                    segments.append(TTSSegment(
                        text=text_part,
                        speed_factor=slow_speed,  # Exactly 0.85x for phonetic clarity
                        pause_after_ms=300,
                        is_pronunciation_drill=True
                    ))
                else:
                    segments.append(TTSSegment(
                        text=text_part,
                        speed_factor=base_speed,
                        pause_after_ms=200 if chunk_idx < len(pause_chunks) - 1 else 100,
                        is_pronunciation_drill=False
                    ))
            is_drill = not is_drill

        # End of pause chunk: attach examiner pause to last segment
        if segments and chunk_idx < len(pause_chunks) - 1:
            segments[-1].pause_after_ms = 650  # 650ms examiner deliberate pause

    return segments if segments else [TTSSegment(text=cleaned, speed_factor=base_speed)]
