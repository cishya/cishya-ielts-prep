"""Conservative bilingual control, independent of UI locale and TTS provider.

This is a high-precision rule layer, not universal language identification.
Unresolved turns need the documented local semantic classifier or clarification.
"""
from __future__ import annotations
from dataclasses import dataclass, replace
import re
import unicodedata

LANGS = {"en", "uz"}
MODES = {"casual", "assisted", "strict_mock"}
APOSTROPHES = "’‘ʻʼ`ʹˈˊ"
CYRILLIC = dict(zip(
    "абвгдеёжзийклмнопрстуфхцчшъьэюяўғқҳ",
    ["a","b","v","g","d","e","yo","j","z","i","y","k","l","m","n",
     "o","p","r","s","t","u","f","x","ts","ch","sh","'","","e","yu","ya","o'","g'","q","h"]
))

def canonical(text: str) -> str:
    """For detection only; never replace the user's original transcript with this."""
    t = unicodedata.normalize("NFC", text).casefold()
    t = t.translate(str.maketrans({a: "'" for a in APOSTROPHES}))
    return "".join(CYRILLIC.get(ch, ch) for ch in t)

def unquoted(text: str) -> str:
    # Single quotes inside words (o'zbek, don't) are deliberately preserved.
    t = re.sub(r'"[^"\n]*"|“[^”\n]*”|«[^»\n]*»', " ", text)
    return re.sub(r"(?<!\w)'[^'\n]+'(?!\w)", " ", t)

def tokens(text: str) -> list[str]:
    return re.findall(r"[a-z]+(?:'[a-z]+)*", canonical(unquoted(text)))

UZ_WORDS = set("""
salom assalomu alaykum men siz biz sen u bugun kecha ertaga hozir qanday qalay
qandaysiz yaxshimisiz yaxshi yomon rahmat uchun bilan haqida qayerda qachon nega
nima nimani menga sizga kerak mumkin lekin ammo chunki ham juda biroz ancha
charchadim tayyorman tushunmadim bilmayman xohlayman iltimos savol savollarini
javob bering gapiring gapir gaplashamiz gaplashaylik qilamiz qilamizmi qilaylik
qilmoqchiman qilgim kelyapti mashq o'zbekcha o'zbek inglizcha tilida davom
bo'ldi to'g'ri yo'q qandaydir yaxshi ekan ekanman ishlayman ishda o'qish
o'rganmoqchiman vaqtim kayfiyatim bugungi tushuntiring ayting ayt ishlar
""".split())
EN_WORDS = set("""
i you we they he she it am is are was were my your our the a an what where when
why how would could should usually because about actually really enjoy think
hometown weekend work study let's practice today tired please tell explain
want like have has do does can need speak talk respond reply answer continue
""".split())
NEUTRAL = {"ok", "okay", "yes", "yeah", "ha", "xo'p", "xop", "hmm", "aha", "normal", "no"}
UZ_TARGET = r"(?:o'?zbek(?:cha|\s+tilida|\s+tiliga)?|uzbek(?:cha|\s+tilida)?)"
EN_TARGET = r"(?:ingliz(?:cha|\s+tilida|\s+tiliga)?|english)"
UZ_ACTION = (r"(?:gapir(?:ing|aylik)?|gaplash(?:ing|aylik|amiz)?|so'zlash(?:ing|aylik|amiz)?|"
             r"javob\s+ber(?:ing|gin|avering)?|davom\s+et(?:ing|aylik|amiz)?|yoz(?:ing|avering)?|"
             r"tushuntir(?:ing)?|ayt(?:ing)?|o't(?:ing|aylik)?|qayt(?:ing|aylik)?)\b")
NEG_UZ = re.compile(r"\b(?:gapirma(?:ng)?|gaplashma(?:ng)?|yozma(?:ng)?|aytma(?:ng)?|berma(?:ng)?|etma(?:ng)?|o'tma(?:ng)?)\b")
NEG_EN = re.compile(r"\b(?:not|don't|dont|never|stop|avoid)\b")
TRANSLATION = re.compile(r"\b(?:translate|translation|means?|how do (?:i|you) say|tarjima|so'zi|degani|degan)\b")

def explicit_request(text: str) -> str | None:
    """Recognize direct language instructions; quoted/negated mentions are not commands.

    The last positive directive wins. Unsupported phrasings go to semantic review.
    """
    t = canonical(unquoted(text))
    for lang, target in (("uz", UZ_TARGET), ("en", EN_TARGET)):
        if re.fullmatch(rf"\s*(?:(?:in|faqat)\s+)?{target}(?:\s+(?:please|iltimos))?[.!?\s]*", t):
            return lang
    clauses = re.split(r"[.!?;,\n]+|\bbut\b|\blekin\b", t)
    found: str | None = None
    for clause in clauses:
        if TRANSLATION.search(clause):
            continue
        if NEG_UZ.search(clause) or NEG_EN.search(clause):
            continue
        candidates: list[tuple[int, str]] = []
        for lang, target in (("uz", UZ_TARGET), ("en", EN_TARGET)):
            patterns = [
                rf"\b{target}\s+{UZ_ACTION}",
                rf"\b(?:speak|talk|respond|reply|answer|continue|switch|write|explain)\b(?:\s+\w+){{0,4}}?\s+{target}\b",
                rf"\b(?:use)\s+{target}\b",
                rf"\b{target}\s+(?:please|iltimos)\b",
                rf"\b(?:nega|why)\b.*?{target}.*?(?:gapir|speak|respond|reply)",
            ]
            for pattern in patterns:
                for m in re.finditer(pattern, clause):
                    candidates.append((m.start(), lang))
        if candidates:
            found = max(candidates)[1]
    return found

def lexical_frame(text: str) -> str | None:
    ts = tokens(text)
    if not ts or (len(ts) <= 2 and set(ts) <= NEUTRAL):
        return None
    uz = sum(t in UZ_WORDS for t in ts)
    en = sum(t in EN_WORDS for t in ts)
    if uz >= 2 and uz >= en:
        return "uz"
    if uz == 1 and en == 0 and ts[0] in {"salom", "charchadim", "tushunmadim", "qandaysiz"}:
        return "uz"
    if en >= 2 and en > uz:
        return "en"
    return None

@dataclass(frozen=True)
class SemanticEvidence:
    # From a separate local classifier, not user-supplied control JSON.
    frame: str | None = None
    role: str = "ambiguous"  # conversation/task_answer/quotation/ambiguous
    confidence: float = 0.0  # model self-report is a heuristic, not calibration
    requested_language: str | None = None
    def __post_init__(self):
        if self.frame not in LANGS | {None} or self.requested_language not in LANGS | {None}:
            raise ValueError("Unsupported semantic language")
        if self.role not in {"conversation", "task_answer", "quotation", "ambiguous"}:
            raise ValueError("Unsupported semantic role")
        if not 0 <= self.confidence <= 1:
            raise ValueError("Invalid confidence")

@dataclass(frozen=True)
class LanguageState:
    conversation: str = "en"
    mode: str = "casual"
    lock: str | None = None
    awaiting_practice_answer: bool = False
    def __post_init__(self):
        if self.conversation not in LANGS or self.lock not in LANGS | {None} or self.mode not in MODES:
            raise ValueError("Invalid language state")

@dataclass(frozen=True)
class Decision:
    state: LanguageState
    reason: str
    needs_semantic_review: bool = False

def decide(state: LanguageState, text: str, *, ui_choice: str | None = None,
           evidence: SemanticEvidence | None = None) -> Decision:
    if ui_choice not in LANGS | {None}:
        raise ValueError("Invalid UI conversation choice")
    evidence = evidence or SemanticEvidence()
    target = ui_choice or explicit_request(text)
    if target is None and evidence.requested_language and evidence.confidence >= .9 and evidence.role == "conversation":
        target = evidence.requested_language
    if target:
        # A current explicit request overrides a previous lock and exits strict English mock.
        mode = "assisted" if target == "uz" and state.mode == "strict_mock" else state.mode
        return Decision(replace(state, conversation=target, lock=None, mode=mode,
                                awaiting_practice_answer=False), "explicit_language_request")
    if state.lock:
        return Decision(replace(state, conversation=state.lock), "language_lock")
    ts = tokens(text)
    if not ts or (len(ts) <= 2 and set(ts) <= NEUTRAL):
        return Decision(state, "ambiguous_backchannel")
    frame = lexical_frame(text)
    if evidence.role == "quotation" and evidence.confidence >= .9:
        return Decision(state, "quotation_not_switch")
    if frame is None and evidence.confidence >= .85 and evidence.role in {"conversation", "task_answer"}:
        frame = evidence.frame
    if state.mode == "assisted" and state.awaiting_practice_answer and state.conversation == "uz" and frame == "en":
        # Only an actively awaited task answer can invoke the coaching exception.
        if evidence.role != "conversation" or evidence.confidence < .9:
            return Decision(replace(state, awaiting_practice_answer=False), "english_task_answer_uz_coaching")
    if frame:
        mode = "assisted" if frame == "uz" and state.mode == "strict_mock" else state.mode
        return Decision(replace(state, conversation=frame, mode=mode,
                                awaiting_practice_answer=False), "conversational_frame")
    return Decision(state, "unresolved_preserve_previous", True)
