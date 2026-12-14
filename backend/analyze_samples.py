import librosa
import numpy as np
import glob
import os

def analyze_audio(path):
    y, sr = librosa.load(path, sr=24000)
    dur = librosa.get_duration(y=y, sr=sr)
    f0, voiced_flag, _ = librosa.pyin(y, fmin=librosa.note_to_hz('C3'), fmax=librosa.note_to_hz('C6'), sr=sr)
    f0_clean = f0[voiced_flag] if voiced_flag is not None else []
    mean_f0 = float(np.mean(f0_clean)) if len(f0_clean) > 0 else 0
    std_f0 = float(np.std(f0_clean)) if len(f0_clean) > 0 else 0
    cent = librosa.feature.spectral_centroid(y=y, sr=sr)
    mean_cent = float(np.mean(cent))
    rms = librosa.feature.rms(y=y)
    mean_rms = float(np.mean(rms))
    return {
        "duration": dur,
        "mean_f0": mean_f0,
        "std_f0": std_f0,
        "spectral_centroid": mean_cent,
        "rms": mean_rms
    }

files = sorted(glob.glob("backend/voice_samples/*.wav"))
print(f"{'Filename':<30} | {'Dur (s)':<8} | {'Pitch F0 (Hz)':<14} | {'F0 Std':<8} | {'Centroid (Hz)':<14}")
print("-" * 85)
for f in files:
    res = analyze_audio(f)
    base = os.path.basename(f)
    print(f"{base:<30} | {res['duration']:<8.2f} | {res['mean_f0']:<14.1f} | {res['std_f0']:<8.1f} | {res['spectral_centroid']:<14.1f}")
