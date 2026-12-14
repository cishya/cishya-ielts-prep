import asyncio
import edge_tts
import os

VOICE = "uz-UZ-MadinaNeural"

# Let's test how edge-tts pronounces:
# 1. o'smoq (with ')
# 2. o‘smoq (with ‘)
# 3. oʻsmoq (with ʻ)
# 4. o'sish
# 5. o'quv
# 6. bo'lim

words = [
    "o'smoq",
    "o‘smoq",
    "oʻsmoq",
    "o'sishingiz",
    "o‘sishingiz",
    "oʻsishingiz",
]

async def main():
    os.makedirs("test_pronounce", exist_ok=True)
    for w in words:
        safe_name = w.replace("'", "ascii").replace("‘", "left").replace("ʻ", "turn")
        c = edge_tts.Communicate(f"Bu so'z {w}.", VOICE)
        path = f"test_pronounce/{safe_name}.mp3"
        await c.save(path)
        print(f"Generated {path}")

if __name__ == "__main__":
    asyncio.run(main())
