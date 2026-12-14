"""
backend/services/edge_tts_worker.py
Persistent Edge-TTS Python worker daemon for ultra-low-latency neural speech synthesis.
Communicates with Node.js via newline-delimited JSON on stdin/stdout.
"""

import os
os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["OMP_NUM_THREADS"] = "1"
os.environ["MKL_NUM_THREADS"] = "1"
os.environ["NUMEXPR_NUM_THREADS"] = "1"

import sys

# Force UTF-8 encoding for standard I/O streams on Windows
if hasattr(sys.stdin, 'reconfigure'):
    sys.stdin.reconfigure(encoding='utf-8', errors='replace')
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')

import json
import asyncio
import base64
import io
import edge_tts
import soundfile as sf
import numpy as np
from scipy import signal

def apply_sulafat_acoustic_tone(audio_bytes: bytes) -> tuple[bytes, str]:
    """
    Applies Sulafat acoustic persona conditioning:
    - Low-mid chest warmth (+2.5dB peaking EQ at 300Hz)
    - Anti-sibilance smoothing (gentle 2nd-order Butterworth lowpass at 7.2kHz)
    - Studio peak leveling (-1.0 dBFS)
    Returns standard 24kHz mono PCM WAV.
    """
    try:
        data, sr = sf.read(io.BytesIO(audio_bytes))
        if data.ndim > 1:
            data = data[:, 0]

        # 1. Chest resonance & acoustic warmth (+2.2dB at 300Hz)
        f0 = 300.0 / (sr / 2)
        Q = 1.0
        gain_db = 2.2
        A = 10 ** (gain_db / 40)
        w0 = np.pi * f0
        alpha = np.sin(w0) / (2 * Q)
        b0 = 1 + alpha * A
        b1 = -2 * np.cos(w0)
        b2 = 1 - alpha * A
        a0 = 1 + alpha / A
        a1 = -2 * np.cos(w0)
        a2 = 1 - alpha / A
        b = np.array([b0, b1, b2]) / a0
        a = np.array([a0, a1, a2]) / a0
        warmed = signal.lfilter(b, a, data)

        # 2. Vocal presence clarity (+1.2dB at 2800Hz)
        f1 = 2800.0 / (sr / 2)
        gain1_db = 1.2
        A1 = 10 ** (gain1_db / 40)
        w1 = np.pi * f1
        alpha1 = np.sin(w1) / (2 * 1.2)
        b0_1 = 1 + alpha1 * A1
        b1_1 = -2 * np.cos(w1)
        b2_1 = 1 - alpha1 * A1
        a0_1 = 1 + alpha1 / A1
        a1_1 = -2 * np.cos(w1)
        a2_1 = 1 - alpha1 / A1
        b_p = np.array([b0_1, b1_1, b2_1]) / a0_1
        a_p = np.array([a0_1, a1_1, a2_1]) / a0_1
        present = signal.lfilter(b_p, a_p, warmed)

        # 3. Gentle sibilance softening at 7500Hz to eliminate synthetic grain
        sos = signal.butter(2, 7500 / (sr / 2), btype='low', output='sos')
        smoothed = signal.sosfilt(sos, present)

        # 4. Peak normalization to -1.0 dB (0.89)
        peak = np.max(np.abs(smoothed))
        if peak > 0:
            smoothed = smoothed * (0.89 / peak)

        out_io = io.BytesIO()
        sf.write(out_io, smoothed, sr, format='WAV', subtype='PCM_16')
        return out_io.getvalue(), "audio/wav"
    except Exception as dsp_err:
        sys.stderr.write(f"[edge_tts_worker] DSP tone shaping fallback: {dsp_err}\n")
        return audio_bytes, "audio/mpeg"

import re

def clean_speech_text(text: str, voice: str = "") -> str:
    """
    Cleans text for Edge TTS so that:
    - ALL XML/HTML/SSML tags are 100% stripped so no code is ever read aloud.
    - <sub alias="..."> is replaced by the alias pronunciation.
    - <break ...> is replaced by natural commas for acoustic pacing.
    - Conversational discourse particles get natural punctuation pauses.
    - Acronyms (IELTS -> Ayelts in Uzbek, eye-elts in English) are spelled phonetically.
    """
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

async def _do_stream(communicate):
    chunks = []
    async for chunk in communicate.stream():
        if chunk.get("type") == "audio":
            chunks.append(chunk.get("data", b""))
    return b"".join(chunks)

async def synthesize(text: str, voice: str, rate: str, pitch: str) -> bytes:
    clean_text = clean_speech_text(text, voice)
    if not clean_text:
        return b""
    is_uz = "uz" in (voice or "").lower()
    # Apply warm, human, unhurried conversational rate and pitch
    eff_rate = rate if rate and rate != "+0%" else ("-4%" if is_uz else "+0%")
    eff_pitch = pitch if pitch and pitch != "-1Hz" and pitch != "+0Hz" else ("+5Hz" if is_uz else "-1Hz")

    communicate = edge_tts.Communicate(clean_text, voice, rate=eff_rate, pitch=eff_pitch)
    try:
        return await asyncio.wait_for(_do_stream(communicate), timeout=16.0)
    except Exception as stream_err:
        sys.stderr.write(f"[edge_tts_worker] synthesize stream error: {stream_err}\n")
        return b""

async def process_request(line_str: str, stdout_lock: asyncio.Lock, synth_sem: asyncio.Semaphore):
    try:
        req = json.loads(line_str)
        req_id = req.get("id")
        text = req.get("text", "").strip()
        voice = req.get("voice", "en-US-AvaMultilingualNeural")
        rate = req.get("rate", "+0%")
        pitch = req.get("pitch", "-1Hz")

        if not text:
            res = {"id": req_id, "error": "empty_text"}
        else:
            async with synth_sem:
                raw_bytes = await synthesize(text, voice, rate, pitch)
            if not raw_bytes:
                res = {"id": req_id, "error": "no_audio_generated"}
            else:
                shaped_bytes, mime_type = apply_sulafat_acoustic_tone(raw_bytes)
                b64 = base64.b64encode(shaped_bytes).decode("ascii")
                res = {
                    "id": req_id,
                    "success": True,
                    "audioBase64": b64,
                    "byteLength": len(shaped_bytes),
                    "mimeType": mime_type
                }
    except Exception as exc:
        sys.stderr.write(f"[edge_tts_worker] Synthesis error: {exc}\n")
        sys.stderr.flush()
        res = {"id": req.get("id") if "req" in locals() else None, "error": str(exc)}

    async with stdout_lock:
        sys.stdout.write(json.dumps(res) + "\n")
        sys.stdout.flush()

async def async_main():
    sys.stderr.write("[edge_tts_worker] Ready and listening on stdin.\n")
    sys.stderr.flush()
    stdout_lock = asyncio.Lock()
    synth_sem = asyncio.Semaphore(1)
    loop = asyncio.get_running_loop()

    while True:
        line = await loop.run_in_executor(None, sys.stdin.readline)
        if not line:
            break
        line_str = line.strip()
        if line_str:
            asyncio.create_task(process_request(line_str, stdout_lock, synth_sem))

def main():
    asyncio.run(async_main())

if __name__ == "__main__":
    main()
