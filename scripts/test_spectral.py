import asyncio
import edge_tts
import numpy as np
import librosa

VOICE = "uz-UZ-MadinaNeural"

async def test():
    items = [
        ("osmoq", "osmoq"),
        ("o_ascii", "o'smoq"),
        ("o_turn", "oʻsmoq"),
        ("o_curly", "o‘smoq"),
        ("o_grave", "o`smoq"),
    ]
    lines = []
    for key, word in items:
        mp3 = f"test_pronounce/{key}.mp3"
        comm = edge_tts.Communicate(f"{word}", VOICE)
        await comm.save(mp3)
        y, sr = librosa.load(mp3, sr=24000)
        centroid = librosa.feature.spectral_centroid(y=y, sr=sr)
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=5)
        lines.append(f"{key}: len={len(y)}, mean_centroid={np.mean(centroid):.1f}, mfcc1={np.mean(mfcc[1]):.1f}")
    
    with open("test_pronounce/results.txt", "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print("Done writing results")

if __name__ == "__main__":
    asyncio.run(test())
