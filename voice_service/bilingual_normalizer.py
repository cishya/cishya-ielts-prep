# Bilingual Uzbek-English Text Normalizer, Phonetic Bridge & Language Frame Classifier.
# Preserves exact `display_text` for UI captions while generating `tts_text` for natural speech.
from __future__ import annotations
import re
from typing import Dict, List, Literal, Optional, Tuple

try:
    # Provided by aisha-org/navoiy-tts repository
    from uztts.normalize import normalize as navoiy_normalize
except ImportError:
    navoiy_normalize = None

APOSTROPHE_CHARS = r"['’‘`ʻʼʹˈˊ]"

# Canonical phonetic bridge for common English terms / IELTS lexicon when embedded
# inside an Uzbek clause (<= 3 words) or attached to Uzbek agglutinative suffixes.
# Note: Only applied to `tts_text` when routed through the Uzbek acoustic model;
# `display_text` ALWAYS preserves the exact standard English spelling!
EN_IN_UZ_PHONETIC_STEMS: Dict[str, str] = {
    "cishya ai": "sishya ey-ay",
    "cishya": "sishya",
    "ielts": "ay-el-ti-es",
    "speaking practice": "spiiking praktis",
    "mock test": "mok test",
    "band score": "bend skor",
    "part 1": "part bir",
    "part 2": "part ikki",
    "part 3": "part uch",
    "cue card": "kyu kard",
    "speaking": "spiiking",
    "writing": "rayting",
    "reading": "riiding",
    "listening": "lisning",
    "vocabulary": "vokabyulari",
    "fluency": "fluensi",
    "pronunciation": "pronansieyshn",
    "grammar": "grammar",
    "feedback": "fiiydbek",
    "topic": "topik",
    "examiner": "egzaminer",
    "idiom": "idiom",
    "collocation": "kollokeyshn",
    "practice": "praktis",
    "level": "level",
    "liquid glass": "likvid glas",
}

# Uzbek agglutinative suffixes commonly attached to borrowed English nouns
UZ_SUFFIX_PATTERN = (
    r"(ning|ni|ga|ka|qa|da|dan|lar|lari|larimiz|lariga|laridan|"
    r"im|ing|i|imiz|ingiz|miz|ngiz|dek|day|cha|chi|mi|ku|dir)?"
)

# Common Uzbek Cyrillic-to-Latin mapping for fallback when uztts.normalize is absent
CYR_TO_LAT_MAP = {
    "А": "A", "а": "a", "Б": "B", "б": "b", "В": "V", "в": "v",
    "Г": "G", "г": "g", "Ғ": "Gʻ", "ғ": "gʻ", "Д": "D", "д": "d",
    "Е": "E", "е": "e", "Ё": "Yo", "ё": "yo", "Ж": "J", "ж": "j",
    "З": "Z", "з": "z", "И": "I", "и": "i", "Й": "Y", "й": "y",
    "К": "K", "к": "k", "Қ": "Q", "қ": "q", "Л": "L", "л": "l",
    "М": "M", "м": "m", "Н": "N", "н": "n", "О": "O", "о": "o",
    "Ў": "Oʻ", "ў": "oʻ", "П": "P", "п": "p", "Р": "R", "р": "r",
    "С": "S", "с": "s", "Т": "T", "т": "t", "У": "U", "у": "u",
    "Ф": "F", "ф": "f", "Х": "X", "х": "x", "Ҳ": "H", "ҳ": "h",
    "Ц": "Ts", "ц": "ts", "Ч": "Ch", "ch": "ch", "Ш": "Sh", "ш": "sh",
    "Ъ": "ʼ", "ъ": "ʼ", "Ь": "", "ь": "", "Э": "E", "э": "e",
    "Ю": "Yu", "ю": "yu", "Я": "Ya", "я": "ya",
}

UZ_NUMBERS = {
    0: "nol", 1: "bir", 2: "ikki", 3: "uch", 4: "toʻrt", 5: "besh",
    6: "olti", 7: "yetti", 8: "sakkiz", 9: "toʻqqiz", 10: "oʻn",
    20: "yigirma", 30: "oʻttiz", 40: "qirq", 50: "ellik",
    60: "oltmish", 70: "yetmish", 80: "sakson", 90: "toʻqson",
    100: "yuz", 1000: "ming",
}


def cyrillic_to_uzbek_latin(text: str) -> str:
    # Converts Uzbek Cyrillic characters to standard Uzbek Latin.
    if not re.search(r"[\u0400-\u04FF]", text):
        return text
    out: List[str] = []
    for idx, ch in enumerate(text):
        if ch in ("Е", "е"):
            prev_ch = text[idx - 1] if idx > 0 else " "
            if idx == 0 or prev_ch in " \t\n-(\"«ʻʼАЕЁИОУЎЭЮЯаеёиоуўэюя":
                out.append("Ye" if ch == "Е" else "ye")
            else:
                out.append("E" if ch == "Е" else "e")
        else:
            out.append(CYR_TO_LAT_MAP.get(ch, ch))
    return "".join(out)


def normalize_uzbek_apostrophes(text: str) -> str:
    # Distinguishes Uzbek digraphs Oʻ/oʻ and Gʻ/gʻ (U+02BB) from tutuq belgisi ʼ (U+02BC).
    # Never deletes apostrophes or collapses oʻ/gʻ to plain o/g.
    text = re.sub(rf"([OoGg]){APOSTROPHE_CHARS}", "\\1\u02bb", text)
    # Tutuq belgisi is used after letters other than O, o, G, g
    text = re.sub(r"([A-DF-NPR-Za-df-npr-z])['’‘`ʼʹˈˊ]([A-Za-z])", "\\1\u02bc\\2", text)
    return text


def expand_uzbek_int(n: int) -> str:
    # Expands integers 0..9999 into natural Uzbek words.
    if n in UZ_NUMBERS:
        return UZ_NUMBERS[n]
    if n < 0 or n >= 10000:
        return str(n)
    parts: List[str] = []
    if n >= 1000:
        thousands = n // 1000
        parts.append(f"{UZ_NUMBERS[thousands]} ming" if thousands > 1 else "ming")
        n %= 1000
    if n >= 100:
        hundreds = n // 100
        parts.append(f"{UZ_NUMBERS[hundreds]} yuz" if hundreds > 1 else "yuz")
        n %= 100
    if n >= 10:
        tens = (n // 10) * 10
        parts.append(UZ_NUMBERS[tens])
        n %= 10
    if n > 0:
        parts.append(UZ_NUMBERS[n])
    return " ".join(parts)


def apply_en_in_uz_phonetic_bridge(text: str) -> str:
    # Replaces short embedded English terms (and hyphenated/direct Uzbek suffixes like
    # 'speakingni', 'speaking-ni', 'feedbackdan') inside an Uzbek TTS string with
    # smooth acoustic equivalents so the Uzbek model does not read English silent vowels
    # or pause awkwardly before the Uzbek suffix.
    for phrase in sorted(EN_IN_UZ_PHONETIC_STEMS.keys(), key=len, reverse=True):
        if " " in phrase:
            phonetic = EN_IN_UZ_PHONETIC_STEMS[phrase]
            text = re.sub(
                rf"\b{re.escape(phrase)}\b",
                phonetic,
                text,
                flags=re.IGNORECASE,
            )

    for stem, phonetic in EN_IN_UZ_PHONETIC_STEMS.items():
        if " " in stem:
            continue
        pattern = re.compile(
            rf"\b{re.escape(stem)}-?{UZ_SUFFIX_PATTERN}\b",
            flags=re.IGNORECASE,
        )
        def _repl(match: re.Match, ph: str = phonetic) -> str:
            suffix = match.group(1) or ""
            return f"{ph}{suffix.lower()}"
        text = pattern.sub(_repl, text)

    return text


def build_uzbek_tts_text(display_text: str) -> str:
    # Produces the exact normalized Uzbek string (`tts_text`) for Navoiy TTS while
    # leaving `display_text` untouched for UI captions.
    t = cyrillic_to_uzbek_latin(display_text)
    t = normalize_uzbek_apostrophes(t)
    t = apply_en_in_uz_phonetic_bridge(t)

    if navoiy_normalize is not None:
        t = navoiy_normalize(t)
    else:
        t = re.sub(
            r"\b(\d{1,4})\b",
            lambda m: expand_uzbek_int(int(m.group(1))),
            t,
        )
    t = re.sub(r"\s+", " ", t).strip()
    return t


def build_english_tts_text(display_text: str) -> str:
    # Produces clean English `tts_text` for CosyVoice2-0.5B.
    t = re.sub(r"\bCishya\b", "Sishya", display_text)
    t = re.sub(r"\s+", " ", t).strip()
    return t


UZ_HIGH_SIGNAL_MARKERS = {
    "salom", "assalomu", "alaykum", "bugun", "uchun", "bilan", "haqida",
    "qanday", "qalay", "yaxshi", "rahmat", "savol", "javob", "mashq",
    "qilamiz", "qilamizmi", "kerak", "mumkin", "lekin", "ammo", "chunki",
    "oʻzbek", "oʻzbekcha", "inglizcha", "gaplashamiz", "tayyorman", "bering",
    "menga", "sizga", "bizga", "mening", "sizning", "boʻladi", "boladi",
}

EN_HIGH_SIGNAL_MARKERS = {
    "the", "what", "where", "when", "why", "how", "would", "could", "should",
    "usually", "because", "about", "actually", "really", "enjoy", "think",
    "hometown", "weekend", "work", "study", "let's", "practice", "today",
}


COMMON_EN_EXCLUSIONS = {
    "evening", "morning", "learning", "speaking", "training", "beginning", "running", "winning",
    "opening", "planning", "meaning", "lightning", "cleaning", "screening",
    "regular", "popular", "particular", "similar", "cellular", "solar", "polar", "dollar", "grammar",
    "human", "woman", "gentleman", "fisherman", "german", "roman", "spokesman",
    "today", "yesterday", "everyday", "holiday", "birthday",
}

def classify_turn_language_intent(
    transcript: str,
    current_conversation_language: Literal["en", "uz"],
    session_mode: Literal["casual", "ielts_part1_assisted", "ielts_strict_mock"],
    language_locked: bool = False,
) -> Tuple[Literal["en", "uz"], str]:
    # Determines the target `conversation_language` ("en" or "uz") and reason code
    # from the user's transcript and active session mode.
    clean = normalize_uzbek_apostrophes(cyrillic_to_uzbek_latin(transcript)).lower().strip()
    tokens = re.findall(r"[a-z\u02bb\u02bc']+", clean)

    if re.search(r"\b(speak\s+(?:in\s+)?uzbek|switch\s+to\s+uzbek|talk\s+in\s+uzbek|o[ʻ'`‘]?zbekcha(?:\s+gaplash[a-z]*|\s+gapir[a-z]*|\s+davom[a-z]*|\s+gapirasizmi)?|o[ʻ'`‘]?zbek\s+tilida\s+gaplash[a-z]*|o[ʻ'`‘]?zbek\s+tilida\s+davom|o[ʻ'`‘]?zbek\s+tiliga\s+o[ʻ'`‘]?t[a-z]*)\b", clean):
        return "uz", "explicit_switch_to_uz"
    if re.search(r"\b(speak\s+(?:in\s+)?english|switch\s+to\s+english|talk\s+in\s+english|inglizcha(?:\s+gaplash[a-z]*|\s+gapir[a-z]*|\s+davom[a-z]*)?|ingliz\s+tilida\s+gaplash[a-z]*|ingliz\s+tilida\s+davom|continue\b.*?\bin\s+english)\b", clean):
        return "en", "explicit_switch_to_en"

    if language_locked:
        return current_conversation_language, "language_lock_preserved"

    if len(tokens) <= 2 and set(tokens).issubset({"ok", "okay", "yes", "yeah", "ha", "xoʻp", "xop", "hmm", "aha", "normal"}):
        return current_conversation_language, "short_backchannel_preserved"

    uz_hits = sum(
        1 for tok in tokens
        if tok not in COMMON_EN_EXCLUSIONS and (
            tok in UZ_HIGH_SIGNAL_MARKERS
            or "\u02bb" in tok
            or (len(tok) >= 4 and tok.endswith(("man", "miz", "siz", "mi", "ning", "ga", "dan", "lar")))
        )
    )
    en_hits = sum(1 for tok in tokens if tok in EN_HIGH_SIGNAL_MARKERS or tok in COMMON_EN_EXCLUSIONS)

    # Crucial Rule: If user is in Uzbek-coached IELTS Part 1 practice (`ielts_part1_assisted`)
    # and answers the practice question in English, DO NOT switch the coaching language to English!
    if session_mode == "ielts_part1_assisted" and current_conversation_language == "uz":
        if en_hits > uz_hits and uz_hits == 0:
            return "uz", "english_practice_answer_in_uzbek_assisted_mode"

    if uz_hits > 0 and uz_hits >= en_hits:
        return "uz", "uzbek_conversational_frame"
    if en_hits > uz_hits:
        return "en", "english_conversational_frame"

    return current_conversation_language, "ambiguous_preserve_previous"
