/**
 * server.js
 * Entry point for the Cishya IELTS backend.
 * Provides Gemini audio assessment, transcription proxy, VAD proxy,
 * verified authentication, server-enforced quotas, and billing boundary.
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config();
dotenv.config({ path: path.join(__dirname, '.env') });

import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs';

import assessRouter from './routes/assess.js';
import transcribeRouter from './routes/transcribe.js';
import vadRouter from './routes/vad.js';
import generateStoryRouter from './routes/generateStory.js';
import practicePartnerRouter from './routes/practicePartner.js';
import billingRouter from './routes/billing.js';
import mockSessionRouter from './routes/mockSession.js';
import voiceRouter from './routes/voice.js';
import contentRouter, { adminContentRouter } from './routes/content.js';
import attemptsRouter from './routes/attempts.js';
import intelligenceRouter from './routes/intelligence.js';
import feedbackRouter from './routes/feedback.js';
import translateRouter from './routes/translate.js';

import { authenticateUser } from './middleware/auth.js';
import { requireQuota } from './middleware/quota.js';
import { initializeFirebaseAdmin } from './services/firebaseAdmin.js';

// ---------------------------------------------------------------------------
// App setup
// ---------------------------------------------------------------------------
const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'http://localhost:5173';

// Initialize Firebase Admin SDK
initializeFirebaseAdmin();

// ---------------------------------------------------------------------------
// Strict CORS
// ---------------------------------------------------------------------------
const VALID_ORIGINS = new Set([
  ALLOWED_ORIGIN,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or same-origin server requests)
      if (!origin) {
        return callback(null, true);
      }
      if (VALID_ORIGINS.has(origin)) {
        return callback(null, true);
      }
      const corsErr = new Error(`CORS origin not allowed: ${origin}`);
      corsErr.status = 403;
      return callback(corsErr);
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key', 'X-Request-Id'],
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

const audioUpload = upload.single('audio');

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

// Health / status check
app.get('/api/status', (req, res) => {
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY);
  const workerUrl = process.env.AUDIO_WORKER_URL || 'http://localhost:8001';
  const model = process.env.GEMINI_MODEL || 'gemini-3.6-flash';

  res.json({
    status: 'ok',
    services: {
      gemini: {
        configured: geminiConfigured,
        model: geminiConfigured ? model : null,
        note: geminiConfigured
          ? 'Gemini API key is configured.'
          : 'GEMINI_API_KEY is not set in backend/.env',
      },
      pythonWorker: {
        url: workerUrl,
        note: 'Audio timestamp worker availability is checked per request.',
      },
      auth: {
        firebaseConfigured: Boolean(process.env.FIREBASE_PROJECT_ID || process.env.FIREBASE_SERVICE_ACCOUNT_KEY),
      },
      billing: {
        stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
      },
    },
    allowedOrigin: ALLOWED_ORIGIN,
  });
});

// Billing boundary
app.use('/api/billing', billingRouter);

// Bounded Mock Exam Session boundary
app.use('/api/mock-session', mockSessionRouter);

// Content management boundary (learner sanitized & admin authoring)
app.use('/api/content', contentRouter);
app.use('/api/admin/content', adminContentRouter);

// Unified Attempt lifecycle boundary
app.use('/api/attempts', attemptsRouter);

// Cross-Skill Diagnostic Intelligence boundary
app.use('/api/intelligence', intelligenceRouter);

// Companion Platform Feedback boundary
app.use('/api/feedback', feedbackRouter);

// Translation Proxy boundary
app.use('/api/translate', translateRouter);

// 3D Render Snapshot Capture Endpoint
app.post('/api/save-render', express.json({ limit: '25mb' }), (req, res) => {
  try {
    const { image, name = 'render_output.png' } = req.body || {};
    if (!image) return res.status(400).json({ error: 'missing_image' });
    const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    const outPath = path.join(process.cwd(), 'public', 'companion', name);
    fs.writeFileSync(outPath, buffer);
    console.log('[RenderCapture] Successfully saved 3D render to:', outPath);
    res.json({ success: true, path: outPath, bytes: buffer.length });
  } catch (err) {
    console.error('[RenderCapture] Error saving render:', err);
    res.status(500).json({ error: err.message });
  }
});

// Audio assessment (Gemini) — requires verified auth & answers/mock quota
app.use(
  '/api/assess',
  authenticateUser,
  (req, res, next) => {
    audioUpload(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({ error: 'file_too_large', message: 'Audio file exceeds the 20 MB limit.' });
        }
        return res.status(400).json({ error: 'upload_error', message: err.message });
      }
      if (err) return res.status(400).json({ error: 'upload_error', message: err.message });
      next();
    });
  },
  requireQuota('answers'),
  assessRouter
);

// Word timestamps (Python worker) — requires verified auth & transcriptions quota
app.use(
  '/api/transcribe',
  authenticateUser,
  requireQuota('transcriptions'),
  (req, res, next) => {
    audioUpload(req, res, (err) => {
      if (err) return res.status(400).json({ error: 'upload_error', message: err.message });
      next();
    });
  },
  transcribeRouter
);

// Pause / VAD detection (Python worker) — requires verified auth & vad quota
app.use(
  '/api/vad',
  authenticateUser,
  requireQuota('vad'),
  (req, res, next) => {
    audioUpload(req, res, (err) => {
      if (err) return res.status(400).json({ error: 'upload_error', message: err.message });
      next();
    });
  },
  vadRouter
);

// Part 2 Story Generation (Gemini AI) — requires verified auth & stories quota
app.use('/api/generate-story', authenticateUser, requireQuota('stories'), generateStoryRouter);

// AI Practice Partner Conversational Chat (Gemini AI) — requires verified auth & chats quota
app.use('/api/practice-partner', authenticateUser, requireQuota('chats'), practicePartnerRouter);

// Studio Neural Audio Synthesis & Streaming Service (English & Native Uzbek)
app.use('/api/voice', voiceRouter);

// ---------------------------------------------------------------------------
// 404 handler
// ---------------------------------------------------------------------------
app.use((_req, res) => {
  res.status(404).json({ error: 'not_found', message: 'Endpoint not found.' });
});

// ---------------------------------------------------------------------------
// Global error handler
// ---------------------------------------------------------------------------
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.message && err.message.startsWith('CORS origin not allowed')) {
    return res.status(403).json({ error: 'cors_forbidden', message: err.message });
  }
  // Sanitize logging: do not log raw tokens, keys, or passwords
  console.error('[server] Request error:', err.message);
  res.status(err.status || 500).json({
    error: err.code || 'internal_error',
    message: err.message || 'An unexpected server error occurred.',
  });
});

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`\n🎙️  Cishya IELTS Backend running on http://localhost:${PORT}`);
  console.log(`   Gemini key : ${process.env.GEMINI_API_KEY ? '✅ set' : '❌ not set (add to .env)'}`);
  console.log(`   Model      : ${process.env.GEMINI_MODEL || 'gemini-3.6-flash'}`);
  console.log(`   Worker URL : ${process.env.AUDIO_WORKER_URL || 'http://localhost:8001'}`);
  console.log(`   CORS origin: ${ALLOWED_ORIGIN}\n`);
});
