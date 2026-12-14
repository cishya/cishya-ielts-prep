import asyncio
import edge_tts

async def check():
    words = ["o'smoq", "o‘smoq", "oʻsmoq", "o`smoq", "osmoq"]
    for w in words:
        c = edge_tts.Communicate(w, "uz-UZ-MadinaNeural", boundary="WordBoundary")
        async for m in c.stream():
            if m["type"] == "WordBoundary":
                print(f"Word: {repr(w)} -> emitted text: {repr(m['text'])}, duration: {m['duration']}")

if __name__ == "__main__":
    asyncio.run(check())
