import edge_tts
import asyncio
import re

def build_human_flow_ssml(text, lang='uz', voice='uz-UZ-MadinaNeural'):
    processed = text
    # 1. English quoted sentences (double quotes only to preserve Uzbek apostrophes in o' and g')
    processed = re.sub(r'"([^"]{4,})"', r'<lang xml:lang="en-US">"\1"</lang>', processed)

    # 2. Loanwords in English
    loanwords = ['feedback', 'IELTS', 'Speaking', 'Reading', 'Writing', 'Listening', 'Vocabulary', 'Grammar', 'Fluency', 'Band']
    for w in loanwords:
        processed = re.sub(rf'\b({w})\b', r'<lang xml:lang="en-US">\1</lang>', processed, flags=re.IGNORECASE)
    
    # 3. Add breath pauses after conversational discourse markers
    openers = ["Qarang,", "To'g'risi,", "Aytgancha,", "Albatta,", "Xo'p bo'ladi,", "Xoʻp boʻladi,", "Menimcha,", "Juda ajoyib,"]
    for op in openers:
        processed = re.sub(rf'({re.escape(op)})', r'\1 <break time="180ms"/>', processed, flags=re.IGNORECASE)

    # 4. Modulate questions with engaging pitch
    ssml = f'''<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="uz-UZ">
    <voice name="{voice}">
        <prosody pitch="-4Hz" rate="+1%">
            {processed}
        </prosody>
    </voice>
</speak>'''
    return ssml

async def run_test():
    sample = "Xo'p bo'ladi, men sizga gapirgan nutqingiz bo'yicha feedback beraman. Qarang, aynan qaysi jihatiga e'tibor qarataylik?"
    ssml = build_human_flow_ssml(sample)
    print("Generated SSML:\n", ssml)
    c = edge_tts.Communicate(ssml, 'uz-UZ-MadinaNeural')
    chunks = []
    async for ch in c.stream():
        if ch.get('type') == 'audio':
            chunks.append(ch['data'])
    raw = b''.join(chunks)
    print("Audio bytes generated:", len(raw))
    with open('backend/test_human_flow.mp3', 'wb') as f:
        f.write(raw)

if __name__ == '__main__':
    asyncio.run(run_test())
