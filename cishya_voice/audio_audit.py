"""Measure generated PCM16 WAV files. Does not assess accent/naturalness or LUFS."""
import argparse
from array import array
import json
import math
from pathlib import Path
import sys
import wave

def audit(path: Path) -> dict:
    if path.stat().st_size > 60_000_000:
        raise ValueError("Audit input too large; split the audition into utterances")
    with wave.open(str(path), "rb") as f:
        if f.getsampwidth() != 2 or f.getcomptype() != "NONE":
            raise ValueError("Expected uncompressed signed PCM16 WAV")
        sr, channels, count = f.getframerate(), f.getnchannels(), f.getnframes()
        if count == 0:
            raise ValueError("Empty WAV")
        values = array("h", f.readframes(count))
        if sys.byteorder != "little":
            values.byteswap()
    peak = max(abs(x) for x in values) / 32768
    rms = math.sqrt(sum((x / 32768) ** 2 for x in values) / len(values))
    return {"file": path.name, "sample_rate_actual": sr, "channels": channels,
            "duration_seconds": count / sr, "peak_linear": peak,
            "rms_dbfs": 20 * math.log10(rms) if rms else None,
            "full_scale_sample_fraction": sum(abs(x) >= 32767 for x in values) / len(values),
            "naturalness": "requires_human_listening", "language_pronunciation": "requires_human_listening",
            "loudness_measure": "RMS dBFS; not LUFS"}

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("files", type=Path, nargs="+")
    a = p.parse_args()
    print(json.dumps([audit(f) for f in a.files], ensure_ascii=False, indent=2))
