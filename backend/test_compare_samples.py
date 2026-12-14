import asyncio
import os
import edge_tts
import soundfile as sf
import numpy as np
import scipy.signal as signal
import io

def apply_studio_mastering(audio_bytes):
    data, sr = sf.read(io.BytesIO(audio_bytes))
    if data.ndim > 1:
        data = data[:, 0]
    
    # 1. Warm chest resonance (+2.0dB at 280Hz)
    f0 = 280.0 / (sr / 2)
    Q = 0.9
    gain_db = 2.0
    A = 10 ** (gain_db / 40)
    w0 = np.pi * f0
    alpha = np.sin(w0) / (2 * Q)
    b = np.array([1 + alpha * A, -2 * np.cos(w0), 1 - alpha * A]) / (1 + alpha / A)
    a = np.array([1 + alpha / A, -2 * np.cos(w0), 1 - alpha / A]) / (1 + alpha / A)
    warmed = signal.lfilter(b, a, data)
    
    # 2. Smooth high-frequency de-esser filter at 7500Hz
    sos = signal.butter(2, 7500 / (sr / 2), btype='low', output='sos')
    smoothed = signal.sosfilt(sos, warmed)
    
    # 3. Peak normalization to -1.2 dBFS
    peak = np.max(np.abs(smoothed))
    if peak > 0:
        smoothed = smoothed * (0.87 / peak)
        
    out_io = io.BytesIO()
    sf.write(out_io, smoothed, sr, format='WAV', subtype='PCM_16')
    return out_io.getvalue()

async def generate_samples():
    sentences = [
        ("greeting", "Assalomu alaykum! O'zingizni qanday his qilyapsiz?"),
        ("vocab", "Bilim, fikr, qiziqish, birinchi, to'g'ri, ko'ngil, ma'no, e'tibor."),
        ("transition", "Endi savolni ingliz tilida beraman. What do you enjoy most about your hometown?"),
        ("english_maya", "Hey there! I am Cishya AI, your speaking companion. What is on your mind today?"),
    ]
    
    os.makedirs("backend/voice_samples", exist_ok=True)
    
    for name, text in sentences:
        # 1. AvaMultilingual
        c_ava = edge_tts.Communicate(text, "en-US-AvaMultilingualNeural", rate="+0%", pitch="-1Hz")
        chunks_ava = []
        async for ch in c_ava.stream():
            if ch.get("type") == "audio":
                chunks_ava.append(ch["data"])
        raw_ava = b"".join(chunks_ava)
        mastered_ava = apply_studio_mastering(raw_ava)
        with open(f"backend/voice_samples/ava_{name}.wav", "wb") as f:
            f.write(mastered_ava)
            
        # 2. Madina Tone-Adjusted Sulafat Clone (for Uzbek sentences)
        if "english" not in name:
            c_madina = edge_tts.Communicate(text, "uz-UZ-MadinaNeural", rate="+1%", pitch="-4Hz")
            chunks_madina = []
            async for ch in c_madina.stream():
                if ch.get("type") == "audio":
                    chunks_madina.append(ch["data"])
            raw_madina = b"".join(chunks_madina)
            mastered_madina = apply_studio_mastering(raw_madina)
            with open(f"backend/voice_samples/madina_{name}.wav", "wb") as f:
                f.write(mastered_madina)
            
    print("Samples generated successfully in backend/voice_samples!")

if __name__ == "__main__":
    asyncio.run(generate_samples())
