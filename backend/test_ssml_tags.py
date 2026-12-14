import asyncio
import edge_tts

async def main():
    ssml = """<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="uz-UZ">
    <voice name="uz-UZ-MadinaNeural">
        <prosody pitch="+6%" rate="-3%">
            Assalomu alaykum! <break time="180ms"/> Qarang, bu masalada judayam ajoyib fikr bildirdingiz.
        </prosody>
        <prosody pitch="+8%" rate="+1%">
            Sizningcha, <break time="120ms"/> keyingi bosqichni qanday boshlasak ekan?
        </prosody>
    </voice>
</speak>"""
    try:
        # Edge TTS Communicator can stream directly from an SSML string if passed as text
        comm = edge_tts.Communicate(ssml, "uz-UZ-MadinaNeural")
        chunks = [c["data"] async for c in comm.stream() if c["type"] == "audio"]
        data = b"".join(chunks)
        print("SSML Communicate bytes:", len(data))
        with open("backend/test_ssml_tags.mp3", "wb") as f:
            f.write(data)
        print("Saved backend/test_ssml_tags.mp3 successfully!")
    except Exception as e:
        print("SSML Communicate error:", e)

if __name__ == "__main__":
    asyncio.run(main())
