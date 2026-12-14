import asyncio
import edge_tts
import os

VOICE = "uz-UZ-MadinaNeural"

tests = [
    ("ascii_quote", "Mashg'ulotlarni tugatishingiz bilan, o'sishingiz yaqqol ko'rsatiladi."),
    ("turned_comma", "Mashgʻulotlarni tugatishingiz bilan, oʻsishingiz yaqqol koʻrsatiladi."),
    ("left_quote", "Mashg‘ulotlarni tugatishingiz bilan, o‘sishingiz yaqqol ko‘rsatiladi."),
    ("cyrillic_o", "Машғулотларни тугатишингиз билан, ўсишингиз яққол кўрсатилади."),
    ("mixed", "Mashg'ulotlarni tugatishingiz bilan, ўсишингиз yaqqol koʻrsatiladi."),
]

async def run():
    os.makedirs("test_audio", exist_ok=True)
    for name, text in tests:
        comm = edge_tts.Communicate(text, VOICE)
        out = f"test_audio/{name}.mp3"
        await comm.save(out)
        print(f"Saved {out}: {os.path.getsize(out)} bytes")

if __name__ == "__main__":
    asyncio.run(run())
