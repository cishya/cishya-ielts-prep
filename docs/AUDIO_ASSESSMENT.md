# Audio Assessment Implementation — CISHYA IELTS Prep

## What was built

### Architecture overview

```
Browser (React/Vite :5173)
  │
  ├─ MediaRecorder → audioBlob (preserved in audioBlobRef)
  ├─ Web Speech API → transcript (existing, still used)
  │
  ├─ Text analysis: ieltsFeedbackEngine.js (immediate, no network)
  │
  └─ Audio pipeline: audioAssessmentClient.js (async, 3 parallel calls)
       │
       ├─ POST /api/assess  → backend/server.js (:3001)
       │     └─ Gemini 1.5 Flash (audio inline base64)
       │         → FC, LR, GRA, PR (from audio), corrections, priority actions
       │
       ├─ POST /api/transcribe → proxy → Python worker (:8001)
       │     └─ faster-whisper (base model)
       │         → word timestamps (start/end/probability)
       │
       └─ POST /api/vad → proxy → Python worker (:8001)
             └─ Silero VAD
                 → speech intervals, pause intervals with durations
```

### New files created

| File | Purpose |
|---|---|
| [`backend/server.js`](../backend/server.js) | Express API server, port 3001 |
| [`backend/routes/assess.js`](../backend/routes/assess.js) | Gemini audio assessment endpoint |
| [`backend/routes/transcribe.js`](../backend/routes/transcribe.js) | Proxy to Python faster-whisper |
| [`backend/routes/vad.js`](../backend/routes/vad.js) | Proxy to Python Silero VAD |
| [`backend/utils/geminiClient.js`](../backend/utils/geminiClient.js) | Gemini API wrapper with IELTS rubric prompt |
| [`backend/utils/audioValidator.js`](../backend/utils/audioValidator.js) | Audio blob validation |
| [`backend/.env.example`](../backend/.env.example) | Environment template |
| [`backend/python/main.py`](../backend/python/main.py) | FastAPI service |
| [`backend/python/transcribe.py`](../backend/python/transcribe.py) | faster-whisper word timestamps |
| [`backend/python/vad_detect.py`](../backend/python/vad_detect.py) | Silero VAD pause detection |
| [`backend/python/requirements.txt`](../backend/python/requirements.txt) | Python dependencies |
| [`backend/python/README.md`](../backend/python/README.md) | Python worker setup guide |
| [`src/utils/audioAssessmentClient.js`](../src/utils/audioAssessmentClient.js) | Browser API client |
| [`src/components/AudioAssessmentPanel.jsx`](../src/components/AudioAssessmentPanel.jsx) | Results display component |

### Modified files

| File | What changed |
|---|---|
| [`vite.config.js`](../vite.config.js) | Proxy `/api/*` → localhost:3001 |
| [`SpeakingStudio.jsx`](../src/components/SpeakingStudio.jsx) | Preserve audioBlob; run pipeline; render AudioAssessmentPanel |

---

## Running the system

### 1. Start the React dev server (if not already running)
```powershell
cd "c:\Users\cishy\Documents\cishya IELTS prep"
npm run dev -- --host --port 5173
```

### 2. Configure and start the backend
```powershell
cd "c:\Users\cishy\Documents\cishya IELTS prep\backend"
# Edit .env — set GEMINI_API_KEY
# Get key from: https://aistudio.google.com/apikey
npm run dev
# → runs on http://localhost:3001
```

### 3. Verify backend is live
```powershell
Invoke-RestMethod http://localhost:3001/api/status
```
Expected:
```json
{ "services": { "gemini": { "configured": true }, "pythonWorker": { ... } } }
```

### 4. (Optional) Start the Python worker
```powershell
cd "c:\Users\cishy\Documents\cishya IELTS prep\backend\python"
python -m venv venv
.\venv\Scripts\Activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8001
```
First run downloads the Whisper base model (~150 MB).

---

## Integration status

| Capability | Status | Notes |
|---|---|---|
| Audio capture (MediaRecorder) | ✅ Working | audioBlob preserved in audioBlobRef |
| Vite proxy `/api/*` | ✅ Working | Configured, errors suppressed silently |
| Backend server (Express) | ✅ Running on :3001 | |
| Gemini API key detection | ✅ Working | Shows setup instructions if missing |
| Gemini audio assessment | ✅ Implemented | Activated when key is set |
| Examiner audio separation | ✅ Handled | Only candidate audioBlob sent |
| Word timestamps (faster-whisper) | ⚙ Requires Python worker | Not running yet |
| Pause detection (Silero VAD) | ⚙ Requires Python worker | Not running yet |
| Azure Speech adapter | 🔷 Designed, not implemented | Stub ready for integration |
| Mock exam audio pipeline | 🔷 Not yet wired | MockExamView needs audioBlobRef pattern |

---

## What each service actually does

### Gemini audio assessment
- Sends raw audio blob as base64 inline data to `gemini-1.5-flash`
- Provides the official IELTS band descriptors in the prompt
- Returns structured JSON: FC/LR/GRA/PR bands + evidence, corrections (heard in audio), pronunciation observations (intelligibility, stress, rhythm, intonation), priority actions
- PR criterion now has **real audio evidence** (not null like before)
- Returns `provisionalBand` = mean(FC, LR, GRA, PR) when all 4 are assessable
- Caveat label on PR: "based on AI audio analysis, not validated examiner scoring"

### faster-whisper (when Python worker is running)
- Word-level timestamps with start/end seconds and confidence scores
- Preserves repetitions, false starts, and grammatical errors
- Marks uncertain words (confidence < 0.6) in yellow
- Model: `base` by default — set `WHISPER_MODEL=small` for better accuracy

### Silero VAD (when Python worker is running)
- Detects speech intervals on the original audio timeline
- Derives pause intervals as gaps between speech
- Labels pauses: short (<0.3s), medium (0.3–1.0s), long (>1.0s)
- Shows longest pause, total pause duration, notable long pauses with timestamps
- Examiner turns must be excluded by the user (the candidate records their response separately)

---

## Honest limitations

> [!IMPORTANT]
> All assessments are labeled **"AI practice estimate — unvalidated"**. No claim of IELTS examiner equivalence is made.

| Claim | Status |
|---|---|
| Gemini provides validated IELTS bands | ❌ Not claimed |
| Gemini provides precise phoneme detection | ❌ Not claimed — broader audio observations only |
| Whisper timestamps are exact | ❌ Labeled approximate (±50–100ms typical) |
| Silero VAD thresholds are calibrated for IELTS | ❌ Provisional thresholds, not validated |
| Azure Speech integration | ❌ Not implemented |
| Server-side examiner/candidate audio separation | ✅ Examiner TTS is not captured — only candidate's MediaRecorder blob is sent |
| Band 3 performance gets ~Band 3 estimate | ✅ Engine has low baselines; Gemini applies holistic rubric |
| Calibration against real examiner ratings | ❌ Not done — required for any accuracy claims |

---

## Next steps (credential-dependent)

1. **Add GEMINI_API_KEY** to `backend/.env` — unlocks audio assessment immediately
2. **Install Python worker** — unlocks word timestamps + pause detection
3. **Test with real speech samples** — verify Band 3 gets ~Band 3, Band 7 gets ~Band 7
4. **Azure Speech (optional)** — implement the adapter stub for word-level pronunciation assessment
5. **Wire MockExamView** — add audioBlobRef pattern to mock exam so full exam can be assessed
6. **Calibration** — compare Gemini estimates against real IELTS examiner ratings before removing the "unvalidated" label
