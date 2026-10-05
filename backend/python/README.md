# IELTS Audio Worker — Python Service

This service provides word timestamps (faster-whisper) and speech activity
detection (Silero VAD) for the CISHYA IELTS assessment platform.

## Prerequisites

- Python 3.10 or later
- pip
- For GPU support: CUDA-compatible GPU (optional — falls back to CPU)

## Setup

### 1. Create a virtual environment

```bash
cd backend/python
python -m venv venv

# Windows:
venv\Scripts\activate

# macOS/Linux:
source venv/bin/activate
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

> **Note:** PyTorch installation depends on your platform. If the above fails,
> install PyTorch manually first before running `pip install -r requirements.txt`:
> https://pytorch.org/get-started/locally/

### 3. Environment variables (optional)

| Variable | Default | Description |
|---|---|---|
| `WHISPER_MODEL` | `base` | Model size: `tiny`, `base`, `small`, `medium`, `large-v3` |
| `VAD_THRESHOLD` | `0.5` | Silero VAD speech confidence threshold (0.0–1.0) |
| `PORT` | `8001` | HTTP port to listen on |

```bash
# Windows (PowerShell):
$env:WHISPER_MODEL = "base"
$env:VAD_THRESHOLD = "0.5"
$env:PORT = "8001"

# macOS/Linux:
export WHISPER_MODEL=base
export VAD_THRESHOLD=0.5
export PORT=8001
```

### 4. Start the service

```bash
uvicorn main:app --host 0.0.0.0 --port 8001
```

### 5. Verify

```bash
curl http://localhost:8001/health
```

Expected response:

```json
{
  "status": "ok",
  "whisper_ready": true,
  "whisper_model": "base",
  "whisper_error": null,
  "vad_ready": true,
  "vad_error": null
}
```

---

## First run

On first run, faster-whisper will download the selected model files.
Approximate download sizes:

| Model | Size |
|---|---|
| `tiny` | ~75 MB |
| `base` | ~145 MB |
| `small` | ~465 MB |
| `medium` | ~1.5 GB |
| `large-v3` | ~3.1 GB |

This is a one-time download; files are cached locally.

Silero VAD (~2 MB) is also downloaded on first run via `torch.hub`.

---

## API reference

### `GET /health`

Returns the service status and whether each model is loaded.

```json
{
  "status": "ok",
  "whisper_ready": true,
  "whisper_model": "base",
  "whisper_error": null,
  "vad_ready": true,
  "vad_error": null
}
```

---

### `POST /transcribe`

Accepts an audio file, returns word-level timestamps.

**Form fields:**

| Field | Type | Required | Description |
|---|---|---|---|
| `file` | file | ✅ | Audio file |
| `format` | string | ❌ | Format override (e.g. `webm`). Inferred from content-type or filename if omitted. |

**Response:**

```json
{
  "words": [
    {
      "word": " Hello",
      "start": 0.24,
      "end": 0.58,
      "probability": 0.97,
      "uncertain": false
    }
  ],
  "full_transcript": "Hello, my name is ...",
  "language": "en",
  "language_probability": 0.999,
  "duration_seconds": 12.4,
  "model_used": "base",
  "note": "Word timestamps are approximate. ..."
}
```

---

### `POST /vad`

Accepts an audio file, returns speech and pause intervals.

**Form fields:**

| Field | Type | Required | Description |
|---|---|---|---|
| `file` | file | ✅ | Audio file |
| `format` | string | ❌ | Format override |
| `threshold` | float | ❌ | VAD confidence threshold (0.0–1.0). Overrides `VAD_THRESHOLD` env var. |

**Response:**

```json
{
  "speech_intervals": [
    { "start": 0.512, "end": 4.096, "duration": 3.584 }
  ],
  "pause_intervals": [
    { "start": 4.096, "end": 4.864, "duration": 0.768, "type": "medium" }
  ],
  "total_speech_duration": 45.2,
  "total_pause_duration": 8.3,
  "longest_pause": 2.1,
  "pause_count": 12,
  "recording_duration": 53.5,
  "thresholds": {
    "speech_threshold": 0.5,
    "min_speech_duration_ms": 250,
    "min_silence_duration_ms": 100,
    "note": "Thresholds are provisional. Not validated against IELTS examiner pause judgements."
  },
  "note": "Pause detection uses Silero VAD on the original audio. ..."
}
```

**Pause types:**

| Type | Duration |
|---|---|
| `short` | < 0.3 s |
| `medium` | 0.3 – 1.0 s |
| `long` | > 1.0 s |

---

## Supported audio formats

`webm`, `mp4`, `ogg`, `wav`, `mp3`, `aac`, `flac`

Formats are decoded via `soundfile` (wav/flac/ogg) or `librosa`/ffmpeg (all others).

---

## Notes and limitations

- **Word timestamps** are approximate (±50–100 ms typical). Gaps between short words and fast speech are most affected.
- **Silero VAD thresholds** (`speech_threshold=0.5`, `min_speech_duration_ms=250`, `min_silence_duration_ms=100`) are provisional and have **not** been calibrated against IELTS examiner pause judgements. Treat pause analytics as indicative, not authoritative.
- The transcription endpoint preserves raw ASR output — repetitions, false starts, and grammatical errors are **not** corrected.
- Examiner speech and preparation time windows **must be excluded by the caller** before interpreting VAD statistics. The service has no knowledge of session structure.
- For improved transcription accuracy, use `small` or larger models. `base` is a practical starting point for development.
- CPU inference is supported but slower (~10–30 s for a 2-minute recording on `base`). GPU inference (CUDA) is 5–10× faster.
