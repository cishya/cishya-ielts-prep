import asyncio
import re
import edge_tts

def build_uzbek_emotional_ssml(text: str) -> str:
    # 1. Clean up spacing
    t = text.strip()
    if t.startswith("<speak"):
        return t

    # 2. Pronunciation alias for common English IELTS words in Uzbek speech
    substitutions = [
        (r'\bIELTS\b', '<sub alias="ayelts">IELTS</sub>'),
        (r'\bfeedback\b', '<sub alias="fidbek">feedback</sub>'),
        (r'\bSpeaking\b', '<sub alias="spiking">Speaking</sub>'),
        (r'\bReading\b', '<sub alias="riding">Reading</sub>'),
        (r'\bWriting\b', '<sub alias="rayting">Writing</sub>'),
        (r'\bListening\b', '<sub alias="lisening">Listening</sub>'),
        (r'\bband\b', '<sub alias="bend">band</sub>'),
        (r'\bPart\s*1\b', 'Part bir'),
        (r'\bPart\s*2\b', 'Part ikki'),
        (r'\bPart\s*3\b', 'Part uch'),
    ]
    for pattern, sub in substitutions:
        t = re.sub(pattern, sub, t, flags=re.IGNORECASE)

    # 3. Natural micro-pauses for conversational discourse markers
    discourse_markers = [
        (r'\b(Qarang(?:-a)?),', r'\1, <break time="190ms"/>'),
        (r'\b(Xoʻp boʻladi|Xo\'p bo\'ladi),', r'\1, <break time="180ms"/>'),
        (r'\b(Albatta),', r'\1, <break time="170ms"/>'),
        (r'\b(Toʻgʻrisi|To\'g\'risi),', r'\1, <break time="180ms"/>'),
        (r'\b(Aytgancha),', r'\1, <break time="180ms"/>'),
        (r'\b(Darvoqe),', r'\1, <break time="170ms"/>'),
        (r'\b(Xullas),', r'\1, <break time="160ms"/>'),
        (r'\b(Masalan),', r'\1, <break time="160ms"/>'),
        (r'\b(Voy),', r'\1! <break time="140ms"/>'),
        (r'\b(Mayli),', r'\1, <break time="150ms"/>'),
        (r'\b(Menimcha),', r'\1, <break time="160ms"/>'),
        (r'\b(Fikrimcha),', r'\1, <break time="160ms"/>'),
    ]
    for pattern, repl in discourse_markers:
        t = re.sub(pattern, repl, t, flags=re.IGNORECASE)

    # 4. Split into sentences and apply emotion/pace prosody
    # Sentence ending in '?' -> curious rising tone (+7% pitch, slightly varied rate)
    # Sentence ending in '!' -> enthusiastic warm tone (+5% pitch, settled pace)
    # Regular sentence -> relaxed conversational pace (-4% rate, +2% pitch)
    sentences = re.split(r'([.?!]+)', t)
    ssml_body = ""

    for i in range(0, len(sentences) - 1, 2):
        chunk = sentences[i].strip()
        punct = sentences[i+1].strip()
        if not chunk:
            continue

        full_sent = f"{chunk}{punct}"

        # If quoting an English question in quotes, switch voice
        quote_match = re.search(r'["“]([^"”]+)["”]', full_sent)
        if quote_match and re.search(r'\b(what|how|why|when|where|who|do|is|can|tell|describe)\b', quote_match.group(1), re.IGNORECASE):
            en_q = quote_match.group(1)
            full_sent = full_sent.replace(f'"{en_q}"', f'<voice name="en-US-AvaNeural">{en_q}</voice>')
            full_sent = full_sent.replace(f'“{en_q}”', f'<voice name="en-US-AvaNeural">{en_q}</voice>')

        if "?" in punct:
            ssml_body += f'<prosody pitch="+7%" rate="-3%">{full_sent}</prosody> <break time="220ms"/> '
        elif "!" in punct:
            ssml_body += f'<prosody pitch="+5%" rate="-2%">{full_sent}</prosody> <break time="180ms"/> '
        else:
            ssml_body += f'<prosody pitch="+2%" rate="-5%">{full_sent}</prosody> <break time="160ms"/> '

    # Catch any trailing fragment
    if len(sentences) % 2 == 1 and sentences[-1].strip():
        ssml_body += f'<prosody pitch="+2%" rate="-4%">{sentences[-1].strip()}</prosody>'

    return f"""<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="uz-UZ">
    <voice name="uz-UZ-MadinaNeural">
        {ssml_body}
    </voice>
</speak>"""

async def test():
    sample = "Xo'p bo'ladi, nutqingiz bo'yicha darhol feedback beraman! Ingliz tilida gapirayotganda pauzalarni kamaytirish uchun fikringizni soddaroq boshlashga harakat qilib ko'ring-a? Bugun yana qaysi IELTS qismiga tayyorgarlik ko'rmoqchisiz?"
    ssml = build_uzbek_emotional_ssml(sample)
    print("Generated SSML:\n", ssml)
    comm = edge_tts.Communicate(ssml, "uz-UZ-MadinaNeural")
    chunks = [c["data"] async for c in comm.stream() if c["type"] == "audio"]
    data = b"".join(chunks)
    print("Emotional audio generated! Bytes:", len(data))
    with open("backend/test_emotional_uz.mp3", "wb") as f:
        f.write(data)
    print("Saved backend/test_emotional_uz.mp3 successfully!")

if __name__ == "__main__":
    asyncio.run(test())
