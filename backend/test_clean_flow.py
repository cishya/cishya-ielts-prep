import asyncio
import edge_tts
import re

def clean_speech_text(text: str, voice: str = "") -> str:
    if not text:
        return ""
    t = text.strip()
    t = re.sub(r'<sub\s+alias=["\']([^"\']+)["\']>.*?</sub>', r'\1', t, flags=re.IGNORECASE)
    t = re.sub(r'<break[^>]*>', ', ', t)
    t = re.sub(r'<[^>]+>', ' ', t)
    t = t.replace("&lt;", " ").replace("&gt;", " ").replace("&amp;", " and ").replace("&quot;", '"')
    is_uz = "uz" in (voice or "").lower()
    if is_uz:
        t = re.sub(r'\bIELTS\b', 'Ayelts', t)
        discourse = [
            (r'\b(Qarang(?:-a)?)(?![,!?.])', r'\1,'),
            (r'\b(Xoʻp boʻladi|Xo\'p bo\'ladi)(?![,!?.])', r'\1,'),
            (r'\b(Albatta)(?![,!?.])', r'\1,'),
            (r'\b(Toʻgʻrisi|To\'g\'risi)(?![,!?.])', r'\1,'),
            (r'\b(Aytgancha)(?![,!?.])', r'\1,'),
            (r'\b(Darvoqe)(?![,!?.])', r'\1,'),
            (r'\b(Xullas)(?![,!?.])', r'\1,'),
            (r'\b(Masalan)(?![,!?.])', r'\1,'),
            (r'\b(Mayli)(?![,!?.])', r'\1,'),
            (r'\b(Menimcha)(?![,!?.])', r'\1,'),
            (r'\b(Fikrimcha)(?![,!?.])', r'\1,'),
        ]
        for pattern, repl in discourse:
            t = re.sub(pattern, repl, t, flags=re.IGNORECASE)
    else:
        t = re.sub(r'\bIELTS\b', 'eye-elts', t)
        discourse_en = [
            (r'\b(Well)(?![,!?.])', r'\1,'),
            (r'\b(Actually)(?![,!?.])', r'\1,'),
            (r'\b(To be honest)(?![,!?.])', r'\1,'),
            (r'\b(You know)(?![,!?.])', r'\1,'),
            (r'\b(By the way)(?![,!?.])', r'\1,'),
        ]
        for pattern, repl in discourse_en:
            t = re.sub(pattern, repl, t, flags=re.IGNORECASE)

    t = re.sub(r'[,]{2,}', ',', t)
    t = re.sub(r'\s+([,!.?])', r'\1', t)
    t = re.sub(r'\s+', ' ', t).strip()
    return t

async def main():
    test_uz = "<speak version='1.0'><voice name='uz-UZ-MadinaNeural'><prosody pitch='+5%'>Xo'p bo'ladi, <break time='180ms'/> nutqingiz bo'yicha darhol feedback beraman! IELTS imtihoniga tayyormisiz?</prosody></voice></speak>"
    test_en = "<speak version='1.0'><voice name='en-US-AvaNeural'><prosody pitch='+0%'>Hey there! <break time='180ms'/> Welcome to your IELTS speaking practice.</prosody></voice></speak>"

    cleaned_uz = clean_speech_text(test_uz, "uz-UZ-MadinaNeural")
    cleaned_en = clean_speech_text(test_en, "en-US-AvaNeural")

    print("Cleaned UZ:", cleaned_uz)
    print("Cleaned EN:", cleaned_en)

    comm_uz = edge_tts.Communicate(cleaned_uz, "uz-UZ-MadinaNeural", rate="-4%", pitch="+5Hz")
    chunks_uz = [c["data"] async for c in comm_uz.stream() if c["type"] == "audio"]
    print("Audio bytes UZ:", len(b"".join(chunks_uz)))

    comm_en = edge_tts.Communicate(cleaned_en, "en-US-AvaNeural", rate="+0%", pitch="-1Hz")
    chunks_en = [c["data"] async for c in comm_en.stream() if c["type"] == "audio"]
    print("Audio bytes EN:", len(b"".join(chunks_en)))

if __name__ == "__main__":
    asyncio.run(main())
