"""Uzbek-span normalization only. Display text and English spans stay untouched."""
import re
import unicodedata

APOS = "'’‘ʻʼ`ʹˈˊ"

def uzbek_tts_text(text: str, *, letter_mark: str = "ʻ", tutuq_mark: str = "ʼ") -> str:
    """Choose these marks after testing the selected tokenizer, not by assumption.

    A single pass avoids the old double-substitution bug: converting o' to oʻ
    then immediately converting that same mark into a tutuq sign inside oʻzbek.
    """
    if letter_mark not in APOS or tutuq_mark not in APOS:
        raise ValueError("Unsupported tokenizer apostrophe forms")
    t = unicodedata.normalize("NFC", text)
    def replace_mark(m):
        prev = t[m.start() - 1]
        return letter_mark if prev in "oOgG" else tutuq_mark
    return re.sub(rf"(?<=[A-Za-z])[{re.escape(APOS)}](?=[A-Za-z])", replace_mark, t)

def normalize_segment(segment: dict, *, letter_mark: str = "ʻ", tutuq_mark: str = "ʼ") -> str:
    if segment["lang"] == "en":
        return segment["text"]
    if segment["lang"] == "uz":
        if re.search(r"[\u0400-\u04ff]", segment["text"]):
            raise ValueError("Use a separately validated Cyrillic-capable TTS adapter or transliterator")
        return uzbek_tts_text(segment["text"], letter_mark=letter_mark, tutuq_mark=tutuq_mark)
    raise ValueError("Unsupported language")
