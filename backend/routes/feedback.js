/**
 * backend/routes/feedback.js
 * Real feedback storage endpoint for Cishya Companion.
 * 
 * Validates category, message, optional contact consent,
 * enforces rate-limiting and persists to backend/data/feedback.json.
 */

import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FEEDBACK_FILE = path.join(__dirname, '..', 'data', 'feedback.json');

// Ensure data directory and feedback.json exist
function ensureFeedbackFile() {
  const dir = path.dirname(FEEDBACK_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(FEEDBACK_FILE)) {
    fs.writeFileSync(FEEDBACK_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

// In-memory IP rate limiter (max 10 submissions per 15 minutes)
const ipSubmissions = new Map();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const MAX_SUBMISSIONS_PER_WINDOW = 10;

function checkRateLimit(ip) {
  const now = Date.now();
  const history = ipSubmissions.get(ip) || [];
  const recent = history.filter(ts => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= MAX_SUBMISSIONS_PER_WINDOW) {
    return false;
  }
  recent.push(now);
  ipSubmissions.set(ip, recent);
  return true;
}

router.post('/', (req, res) => {
  try {
    const ip = req.ip || req.connection?.remoteAddress || 'unknown';
    if (!checkRateLimit(ip)) {
      return res.status(429).json({
        success: false,
        error: 'rate_limited',
        message: 'Too many feedback submissions. Please try again later.'
      });
    }

    const { category, message, contact, route, locale } = req.body || {};

    const validCategories = ['bug', 'suggestion', 'other'];
    if (!category || !validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        error: 'invalid_category',
        message: `Category must be one of: ${validCategories.join(', ')}`
      });
    }

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'empty_message',
        message: 'Message cannot be empty.'
      });
    }

    if (message.length > 2500) {
      return res.status(400).json({
        success: false,
        error: 'message_too_long',
        message: 'Message cannot exceed 2500 characters.'
      });
    }

    ensureFeedbackFile();

    let feedbackList = [];
    try {
      const data = fs.readFileSync(FEEDBACK_FILE, 'utf-8');
      feedbackList = JSON.parse(data);
      if (!Array.isArray(feedbackList)) feedbackList = [];
    } catch (readErr) {
      feedbackList = [];
    }

    const newEntry = {
      id: 'fb_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      category,
      message: message.trim(),
      contact: contact ? String(contact).trim().substring(0, 200) : null,
      route: route ? String(route).substring(0, 100) : null,
      locale: locale ? String(locale).substring(0, 10) : 'en',
      createdAt: new Date().toISOString(),
      userAgent: req.headers['user-agent'] ? String(req.headers['user-agent']).substring(0, 200) : null
    };

    feedbackList.push(newEntry);

    // Keep up to 2000 most recent feedback entries
    if (feedbackList.length > 2000) {
      feedbackList = feedbackList.slice(-2000);
    }

    fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(feedbackList, null, 2), 'utf-8');

    return res.status(201).json({
      success: true,
      id: newEntry.id,
      receivedAt: newEntry.createdAt
    });
  } catch (err) {
    console.error('Feedback submission error:', err);
    return res.status(500).json({
      success: false,
      error: 'server_error',
      message: 'Failed to record feedback. Please try again.'
    });
  }
});

export default router;
