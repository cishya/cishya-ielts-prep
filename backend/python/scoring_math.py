"""
scoring_math.py — Strict Python backend math for IELTS band scoring.

Mathematical Specification:
- Averages the 4 criteria: Fluency & Coherence (FC), Lexical Resource (LR),
  Grammatical Range & Accuracy (GRA), and Pronunciation (PR).
- Rounds to the nearest .0, .25, .5, or .75:
    quarter_band = round(raw_mean * 4.0) / 4.0
- Clamps strictly to official IELTS band range [1.0, 9.0].
- Also provides official IELTS standard rounding (.25 rounds up to .50, .75 rounds up to 1.00).
- Fully crash-proof: handles None, missing criteria, string numbers, or zero inputs.
"""

from __future__ import annotations

import math
from typing import Any


def round_to_nearest_quarter(val: float) -> float:
    """
    Rounds a numeric band value to the nearest quarter band (.0, .25, .5, or .75).
    Example:
      6.12 -> 6.0
      6.15 -> 6.25
      6.25 -> 6.25
      6.38 -> 6.5
      6.62 -> 6.5
      6.65 -> 6.75
      6.88 -> 7.0
    """
    snapped = round(float(val) * 4.0) / 4.0
    return max(1.0, min(9.0, snapped))


def round_official_ielts(val: float) -> float:
    """
    Official IELTS overall rounding rule:
    - If average ends in .25, rounds UP to .5
    - If average ends in .75, rounds UP to next whole band (1.0)
    - If average ends in < .25, rounds down to .0
    - If average ends in >= .25 and < .75, rounds to .5
    - If average ends in >= .75, rounds to next whole band
    """
    base = math.floor(val)
    remainder = round(val - base, 4)
    if remainder < 0.25:
        snapped = float(base)
    elif remainder < 0.75:
        snapped = float(base) + 0.5
    else:
        snapped = float(base) + 1.0
    return max(1.0, min(9.0, snapped))


def sanitize_criterion_score(score: Any) -> float | None:
    """Sanitizes an individual criterion score into a float in [1.0, 9.0] or None."""
    if score is None or score == "—" or score == "":
        return None
    try:
        val = float(score)
        if math.isnan(val) or val < 1.0 or val > 9.0:
            return None
        # Snap individual criteria to half bands (standard IELTS rubric increments)
        return round(val * 2.0) / 2.0
    except (ValueError, TypeError):
        return None


def calculate_ielts_band_math(
    fc: Any,
    lr: Any,
    gra: Any,
    pr: Any = None,
) -> dict[str, Any]:
    """
    Calculates overall IELTS band score strictly enforcing:
    1. Arithmetic average of available criteria.
    2. Quarter-band rounding (.0, .25, .5, or .75).
    3. Official IELTS standard rounding (.0 or .5).
    4. Handles missing acoustic PR by providing provisional 3-criteria scores.
    """
    num_fc = sanitize_criterion_score(fc)
    num_lr = sanitize_criterion_score(lr)
    num_gra = sanitize_criterion_score(gra)
    num_pr = sanitize_criterion_score(pr)

    valid_scores = [s for s in [num_fc, num_lr, num_gra, num_pr] if s is not None]

    if not valid_scores:
        return {
            "status": "cannot_assess",
            "raw_average": 0.0,
            "quarter_band": None,
            "quarter_band_formatted": "—",
            "official_band": None,
            "is_provisional": True,
            "criteria_count": 0,
            "fc": None,
            "lr": None,
            "gra": None,
            "pr": None,
            "note": "Insufficient data to calculate IELTS band score.",
        }

    raw_average = sum(valid_scores) / float(len(valid_scores))
    quarter_band = round_to_nearest_quarter(raw_average)
    quarter_str = f"{quarter_band:.2f}".rstrip("0").rstrip(".")

    is_all_four = len(valid_scores) == 4
    official_band = round_official_ielts(raw_average) if is_all_four else None

    # Descriptor label based on score
    def get_descriptor(b: float) -> str:
        if b >= 8.5:
            return "Expert User"
        if b >= 7.5:
            return "Very Good User"
        if b >= 6.5:
            return "Competent / Good User"
        if b >= 5.5:
            return "Modest User"
        if b >= 4.5:
            return "Limited User"
        return "Extremely Limited User"

    return {
        "status": "assessable" if is_all_four else "provisional",
        "raw_average": round(raw_average, 3),
        "quarter_band": quarter_band,
        "quarter_band_formatted": quarter_str,
        "official_band": official_band,
        "band_descriptor": get_descriptor(quarter_band),
        "is_provisional": not is_all_four,
        "criteria_count": len(valid_scores),
        "fc": num_fc,
        "lr": num_lr,
        "gra": num_gra,
        "pr": num_pr,
        "note": (
            "Complete 4-criteria assessment."
            if is_all_four
            else "Provisional 3-criteria assessment (FC, LR, GRA); PR acoustic data was omitted or unavailable."
        ),
    }
