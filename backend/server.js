/**
 * server.js
 * Entry point for the Cishya IELTS backend.
 * Provides Gemini audio assessment, transcription proxy, and VAD proxy.
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';

import assessRouter from './routes/assess.js';
import transcribeRouter from './routes/transcribe.js';
import vadRouter from './routes/vad.js';
import generateStoryRouter from './routes/generateStory.js';
import practicePartnerRouter from './routes/practicePartner.js';

// ---------------------------------------------------------------------------
// App setup
// ---------------------------------------------------------------------------
const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'http://localhost:5173';

// ---------------------------------------------------------------------------
// CORS
// ---------------------------------------------------------------------------
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or same-origin)
      if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
        return callback(null, true);
      }
      callback(null, true); // Dev-friendly
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// Pre-flight requests
app.options('*', cors());

// Body parser for plain JSON endpoints (not used for multipart routes)
app.use(express.json({ limit: '1mb' }));

// ---------------------------------------------------------------------------
// Multer — memory storage, 20 MB limit
// ---------------------------------------------------------------------------
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
  fileFilter(_req, file, cb) {
    const allowed = [
      'audio/webm',
      'audio/mp4',
      'audio/ogg',
      'audio/wav',
      'audio/x-wav',
      'audio/wave',
      'audio/aac',
      'audio/mpeg',
    ];
    const mime = (file.mimetype || '').toLowerCase().split(';')[0].trim();
    if (allowed.includes(mime)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported audio MIME type: ${file.mimetype}`));
    }
  },
});

// Single-file upload middleware — exposed so routes can use it
const audioUpload = upload.single('audio');

// Wrap multer per-route so errors are caught centrally
function withAudioUpload(handler) {
  return (req, res, next) => {
    audioUpload(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({
            error: 'file_too_large',
            message: 'Audio file exceeds the 20 MB limit. Please record a shorter response.',
          });
        }
        return res.status(400).json({ error: 'upload_error', message: err.message });
      }
      if (err) {
        return res.status(400).json({ error: 'upload_error', message: err.message });
      }
      handler(req, res, next);
    });
  };
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

// Health / status check
app.get('/api/status', (req, res) => {
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY);
  const workerUrl = process.env.AUDIO_WORKER_URL || 'http://localhost:8001';
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash';

  res.json({
    status: 'ok',
    services: {
      gemini: {
        configured: geminiConfigured,
        model: geminiConfigured ? model : null,
        note: geminiConfigured
          ? 'Gemini API key is set.'
          : 'GEMINI_API_KEY is not set. Copy .env.example to .env and add your key.',
      },
      pythonWorker: {
        url: workerUrl,
        note: 'Availability is checked on each request. Run the Python worker separately.',
      },
    },
    allowedOrigin: ALLOWED_ORIGIN,
  });
});

// Audio assessment (Gemini) — multer runs first, then the router handles /
app.use('/api/assess', (req, res, next) => {
  audioUpload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'file_too_large', message: 'Audio file exceeds the 20 MB limit.' });
      return res.status(400).json({ error: 'upload_error', message: err.message });
    }
    if (err) return res.status(400).json({ error: 'upload_error', message: err.message });
    next();
  });
}, assessRouter);

// Word timestamps (Python worker)
app.use('/api/transcribe', (req, res, next) => {
  audioUpload(req, res, (err) => {
    if (err) return res.status(400).json({ error: 'upload_error', message: err.message });
    next();
  });
}, transcribeRouter);

// Pause / VAD detection (Python worker)
app.use('/api/vad', (req, res, next) => {
  audioUpload(req, res, (err) => {
    if (err) return res.status(400).json({ error: 'upload_error', message: err.message });
    next();
  });
}, vadRouter);

// Part 2 Story Generation (Gemini AI)
app.use('/api/generate-story', generateStoryRouter);

// AI Practice Partner Conversational Chat (Gemini AI)
app.use('/api/practice-partner', practicePartnerRouter);

// ---------------------------------------------------------------------------
// 404 handler
// ---------------------------------------------------------------------------
app.use((_req, res) => {
  res.status(404).json({ error: 'not_found', message: 'Endpoint not found.' });
});

// ---------------------------------------------------------------------------
// Global error handler — must have 4 params for Express to treat it as error middleware
// ---------------------------------------------------------------------------
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('[server] Unhandled error:', err);
  res.status(500).json({ error: 'internal_error', message: 'An unexpected server error occurred.' });
});

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`\n🎙️  Cishya IELTS Backend running on http://localhost:${PORT}`);
  console.log(`   Gemini key : ${process.env.GEMINI_API_KEY ? '✅ set' : '❌ not set (add to .env)'}`);
  console.log(`   Model      : ${process.env.GEMINI_MODEL || 'gemini-3.5-flash'}`);
  console.log(`   Worker URL : ${process.env.AUDIO_WORKER_URL || 'http://localhost:8001'}`);
  console.log(`   CORS origin: ${ALLOWED_ORIGIN}\n`);
});
