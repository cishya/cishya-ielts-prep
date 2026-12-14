/**
 * backend/routes/translate.js
 * High-speed translation endpoint for IELTS Academic text into Uzbek.
 * Supports single words, phrases, and extended academic sentences.
 */

import express from 'express';

const router = express.Router();
const memoryCache = new Map();

router.get('/', async (req, res) => {
  const text = (req.query.text || '').trim();
  const from = req.query.from || 'en';
  const to = req.query.to || 'uz';

  if (!text) {
    return res.status(400).json({ error: 'missing_text', message: 'Query parameter text is required' });
  }

  const cacheKey = `${from}:${to}:${text.toLowerCase()}`;
  if (memoryCache.has(cacheKey)) {
    return res.json({ success: true, translation: memoryCache.get(cacheKey), from, to, cached: true });
  }

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(from)}&tl=${encodeURIComponent(to)}&dt=t&q=${encodeURIComponent(text)}`;
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const translated = data[0].map((item) => (item && item[0] ? item[0] : '')).join('').trim();
        if (translated) {
          memoryCache.set(cacheKey, translated);
          return res.json({ success: true, translation: translated, from, to });
        }
      }
    }
  } catch (err) {
    console.warn('[translate] Google GTX translate error:', err.message);
  }

  // Secondary fallback: MyMemory
  try {
    const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 500))}&langpair=${encodeURIComponent(from)}|${encodeURIComponent(to)}`;
    const mmRes = await fetch(mmUrl);
    if (mmRes.ok) {
      const mmData = await mmRes.json();
      if (mmData?.responseData?.translatedText) {
        const cleaned = mmData.responseData.translatedText
          .replace(/&#39;/g, "'")
          .replace(/&quot;/g, '"')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>');
        if (cleaned && !cleaned.toLowerCase().includes('mymemory warning')) {
          memoryCache.set(cacheKey, cleaned);
          return res.json({ success: true, translation: cleaned, from, to });
        }
      }
    }
  } catch (err) {
    console.warn('[translate] MyMemory fallback error:', err.message);
  }

  return res.json({ success: true, translation: text, from, to, fallback: true });
});

export default router;
