import asyncio
import edge_tts

async def main():
    # Test 1: Plain text
    comm1 = edge_tts.Communicate("Salom! Qarang, bu masalada judayam ajoyib fikr bildirdingiz. Sizningcha, keyingi bosqichni qanday boshlasak ekan?", "uz-UZ-MadinaNeural", rate="+1%", pitch="-4Hz")
    data1 = b"".join([c["data"] async for c in comm1.stream() if c["type"] == "audio"])
    print("Plain text audio bytes:", len(data1))

    # Test 2: Rich prosodic text with micro-breaks and conversational markers
    # In edge-tts, rate and pitch can be modulated or punctuation-driven
    rich_text = "Salom! Qarang... bu masalada, judayam ajoyib fikr bildirdingiz. Sizningcha — keyingi bosqichni, qanday boshlasak ekan?"
    comm2 = edge_tts.Communicate(rich_text, "uz-UZ-MadinaNeural", rate="-2%", pitch="+4Hz")
    data2 = b"".join([c["data"] async for c in comm2.stream() if c["type"] == "audio"])
    print("Prosodic text audio bytes:", len(data2))

    with open("backend/test_plain.mp3", "wb") as f:
        f.write(data1)
    with open("backend/test_prosodic.mp3", "wb") as f:
        f.write(data2)
    print("Both audio files saved successfully!")

if __name__ == "__main__":
    asyncio.run(main())
