import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from bilingual_normalizer import (
    normalize_uzbek_apostrophes,
    cyrillic_to_uzbek_latin,
    apply_en_in_uz_phonetic_bridge,
    build_uzbek_tts_text,
    build_english_tts_text,
    classify_turn_language_intent,
)
from cishya_voice_service import SpeechPlan, SpeechSegment, SessionState, strip_thinking_and_parse_json


def test_f01_initial_session_state():
    session = SessionState("s-01")
    assert session.conversation_language == "en"
    assert session.remaining_seconds() == 1800.0


def test_f02_explicit_uzbek_switch():
    lang, reason = classify_turn_language_intent("Oʻzbekcha gaplashaylik.", "en", "casual")
    assert lang == "uz"
    assert "explicit" in reason


def test_f03_unprompted_uzbek_turn():
    lang, reason = classify_turn_language_intent("Bugun ishda charchadim.", "en", "casual")
    assert lang == "uz"


def test_f04_uzbek_frame_with_english_loanwords():
    lang, reason = classify_turn_language_intent("Bugun speaking practice qilamizmi?", "uz", "casual")
    assert lang == "uz"
    tts_text = build_uzbek_tts_text("Bugun speaking practice qilamizmi?")
    assert "spiiking praktis" in tts_text


def test_f05_f06_ielts_part1_assisted_flow():
    # User in Uzbek assisted mode answers in English
    lang, reason = classify_turn_language_intent(
        "I usually read books in the evening.",
        current_conversation_language="uz",
        session_mode="ielts_part1_assisted",
    )
    # Stays in Uzbek coaching mode!
    assert lang == "uz"
    assert reason == "english_practice_answer_in_uzbek_assisted_mode"


def test_f07_explicit_switch_to_english():
    lang, reason = classify_turn_language_intent(
        "Let's continue the whole conversation in English.",
        current_conversation_language="uz",
        session_mode="casual",
    )
    assert lang == "en"
    assert "explicit" in reason


def test_f08_short_backchannel():
    for word in ["OK", "Ha", "Yes", "Hmm", "Xoʻp"]:
        lang, reason = classify_turn_language_intent(word, "uz", "casual")
        assert lang == "uz"
        assert reason == "short_backchannel_preserved"


def test_f16_barge_in_interruption_tracking():
    session = SessionState("s-inter")
    gen1 = session.generation_id
    gen2 = session.interrupt_current_generation()
    assert gen2 == gen1 + 1
    assert gen1 in session.cancelled_generations


def test_f18_pause_and_resume_timer():
    session = SessionState("s-timer")
    session.start_or_resume_clock()
    session.pause_clock()
    rem = session.remaining_seconds()
    assert 1795.0 <= rem <= 1800.0


def test_f23_strip_thinking_and_parse_json():
    raw = "<think>Let me think about IELTS Speaking</think>```json\n{\"schema_version\": 1, \"turn_id\": \"t1\", \"conversation_language\": \"en\", \"mode\": \"casual\", \"voice_id\": \"cishya_original_v1\", \"emotion\": \"warm\", \"display_text\": \"Hello!\", \"segments\": [{\"text\": \"Hello!\", \"lang\": \"en\", \"kind\": \"chat\"}]}\n```"
    parsed = strip_thinking_and_parse_json(raw)
    plan = SpeechPlan.model_validate(parsed)
    assert plan.display_text == "Hello!"
    assert plan.conversation_language == "en"


def test_apostrophe_normalization():
    # O' and G' -> \u02bb
    assert "\u02bb" in normalize_uzbek_apostrophes("o'zbek")
    assert "\u02bb" in normalize_uzbek_apostrophes("g'alaba")
    # ma'no -> \u02bc
    assert "\u02bc" in normalize_uzbek_apostrophes("ma'no")
    assert "\u02bc" in normalize_uzbek_apostrophes("san'at")


def test_agglutinative_suffix_phonetic_bridge():
    text = "Speakingni mashq qilamiz, keyin feedbackdan foydalanamiz."
    tts = build_uzbek_tts_text(text)
    assert "spiikingni" in tts
    assert "fiiydbekdan" in tts


if __name__ == "__main__":
    tests = [
        test_f01_initial_session_state,
        test_f02_explicit_uzbek_switch,
        test_f03_unprompted_uzbek_turn,
        test_f04_uzbek_frame_with_english_loanwords,
        test_f05_f06_ielts_part1_assisted_flow,
        test_f07_explicit_switch_to_english,
        test_f08_short_backchannel,
        test_f16_barge_in_interruption_tracking,
        test_f18_pause_and_resume_timer,
        test_f23_strip_thinking_and_parse_json,
        test_apostrophe_normalization,
        test_agglutinative_suffix_phonetic_bridge,
    ]
    for t in tests:
        t()
        print(f"PASS: {t.__name__}")
    print("\nALL VOICE TESTS PASSED!")
