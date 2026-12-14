import asyncio
import os
import edge_tts
import librosa
import soundfile as sf

VOICE = "uz-UZ-MadinaNeural"
RATE = "-10%"
PITCH = "+6Hz"

# Using standard Uzbek modifier letter turned comma \u02bb (ʻ) so Azure TTS recognizes the Uzbek Oʻ and Gʻ phonemes
CLIPS = [
    {
        "id": 1,
        "filename_base": "scene1_uz",
        "spoken_text": "Salom! Sishya sun'iy intellektiga xush kelibsiz! Bu yerda shunchaki bitta boʻlim emas... balki Riding, Lisning, Rayting va Spiking... barcha toʻrtta koʻnikma bir joyda, real vaqtda tahlil qilinadi.",
    },
    {
        "id": 2,
        "filename_base": "scene2_uz",
        "spoken_text": "Endi nima oʻqishni bilmay, boshingiz qotmaydi. Sishya sun'iy intellekti toʻrtta modul boʻyicha zaif tomonlaringizni aniqlaydi... va ertangi kun uchun aynan sizga moslashtirilgan, shaxsiy oʻquv rejasini tuzib beradi.",
    },
    {
        "id": 3,
        "filename_base": "scene3_uz",
        "spoken_text": "Har kuni ertalab Sishya sun'iy intellekti sizni ruhlantiradi: Bugun kechagidan ham yaxshiroq natija koʻrsata olasizmi? Mashgʻulotlarni tugatishingiz bilan... kechagi va bugungi yutuqlaringiz taqqoslanib, oʻsishingiz yaqqol koʻrsatiladi!",
    },
    {
        "id": 4,
        "filename_base": "scene4_uz",
        "spoken_text": "Sishya sun'iy intellekti har kuni siz bilan birga! Uch-de hamrohingiz bilan istalgan paytda bemalol suhbatlashib, barcha modullar boʻyicha maslahatlar olishingiz mumkin... Keling, barcha koʻnikmalarni birgalikda oʻstirib, orzuingizdagi natijaga birga erishamiz!",
    }
]

async def generate():
    out_dir = os.path.join("public", "assets", "audio", "how_it_works")
    os.makedirs(out_dir, exist_ok=True)
    durations = {}
    
    for clip in CLIPS:
        name = clip["filename_base"]
        mp3_path = os.path.join(out_dir, f"{name}.mp3")
        wav_path = os.path.join(out_dir, f"{name}.wav")
        
        comm = edge_tts.Communicate(clip["spoken_text"], VOICE, rate=RATE, pitch=PITCH)
        await comm.save(mp3_path)
        
        y, sr = librosa.load(mp3_path, sr=24000)
        dur = len(y) / sr
        sf.write(wav_path, y, sr, subtype='PCM_16')
        durations[clip["id"]] = round(dur, 1)
        print(f"Generated {name}: {dur:.2f}s ({os.path.getsize(mp3_path)} B mp3, {os.path.getsize(wav_path)} B wav)")
        
    with open("test_pronounce/gen_durations.txt", "w", encoding="utf-8") as f:
        for cid, d in durations.items():
            f.write(f"Scene {cid}: {d}s\n")
            
if __name__ == "__main__":
    asyncio.run(generate())
