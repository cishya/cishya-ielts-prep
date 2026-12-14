/**
 * routes/practicePartner.js
 * Conversational dialogue partner for IELTS Speaking Practice.
 *
 * Implements:
 * 1. Assistant Identity: Strictly Cishya AI in both languages.
 * 2. Explicit language switching: English default, switches to Uzbek on explicit request
 *    ("Speak Uzbek", "Oʻzbekcha gapiring", "Switch to English", "Inglizcha davom eting").
 * 3. Bounded conversation history (max 6 turns) to manage cost and latency.
 * 4. High-warmth conversational flow with clean spoken output (no markdown or bracketed tags).
 * 5. Platform feature awareness and supportive feedback.
 */

import express from 'express';
import { GoogleGenAI } from '@google/genai';
import { normalizeUzbek } from '../services/sulafatVoiceService.js';

const router = express.Router();

const CANDIDATE_MODELS = [
  process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
];

const CYR_MAP = {
  'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'j','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n',
  'о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'x','ц':'ts','ч':'ch','ш':'sh','ъ':'\'','ь':'','э':'e','ю':'yu','я':'ya',
  'ў':'o\'','ғ':'g\'','қ':'q','ҳ':'h'
};

export function canonical(text) {
  let t = (text || '').normalize('NFC').toLowerCase();
  t = t.replace(/[’‘ʻʼ`ʹˈˊ]/g, "'");
  return t.split('').map(c => CYR_MAP[c] || c).join('');
}

export function unquoted(text) {
  let t = (text || '').replace(/"[^"\n]*"|“[^”\n]*”|«[^»\n]*»/g, ' ');
  return t.replace(/(?<!\w)'[^'\n]+'(?!\w)/g, ' ');
}

export function tokens(text) {
  const matches = canonical(unquoted(text)).match(/[a-z]+(?:'[a-z]+)*/g);
  return matches || [];
}

const UZ_WORDS = new Set(`
salom assalomu alaykum men siz biz sen u bugun kecha ertaga hozir qanday qalay
qandaysiz yaxshimisiz yaxshi yomon rahmat uchun bilan haqida qayerda qachon nega
nima nimani menga sizga kerak mumkin lekin ammo chunki ham juda biroz ancha
charchadim tayyorman tushunmadim bilmayman xohlayman iltimos savol savollarini
javob bering gapiring gapir gaplashamiz gaplashaylik qilamiz qilamizmi qilaylik
qilmoqchiman qilgim kelyapti mashq o'zbekcha o'zbek inglizcha tilida davom
bo'ldi to'g'ri yo'q qandaydir yaxshi ekan ekanman ishlayman ishda o'qish
o'rganmoqchiman vaqtim kayfiyatim bugungi tushuntiring ayting ayt ishlar
`.trim().split(/\s+/));

const EN_WORDS = new Set(`
i you we they he she it am is are was were my your our the a an what where when
why how would could should usually because about actually really enjoy think
hometown weekend work study let's practice today tired please tell explain
want like have has do does can need speak talk respond reply answer continue
`.trim().split(/\s+/));

const NEUTRAL = new Set(["ok", "okay", "yes", "yeah", "ha", "xo'p", "xop", "hmm", "aha", "normal", "no"]);

const UZ_TARGET = "(?:o'?zbek(?:cha|\\s+tilida|\\s+tiliga)?|uzbek(?:cha|\\s+tilida)?)";
const EN_TARGET = "(?:ingliz(?:cha|\\s+tilida|\\s+tiliga)?|english)";
const UZ_ACTION = "(?:gapir(?:ing|aylik)?|gaplash(?:ing|aylik|amiz)?|so'zlash(?:ing|aylik|amiz)?|javob\\s+ber(?:ing|gin|avering)?|davom\\s+et(?:ing|aylik|amiz)?|yoz(?:ing|avering)?|tushuntir(?:ing)?|ayt(?:ing)?|o't(?:ing|aylik)?|qayt(?:ing|aylik)?)\\b";

const NEG_UZ = /\b(?:gapirma(?:ng)?|gaplashma(?:ng)?|yozma(?:ng)?|aytma(?:ng)?|berma(?:ng)?|etma(?:ng)?|o'tma(?:ng)?)\b/i;
const NEG_EN = /\b(?:not|don't|dont|never|stop|avoid)\b/i;
const TRANSLATION = /\b(?:translate|translation|means?|how do (?:i|you) say|tarjima|so'zi|degani|degan)\b/i;

export function detectExplicitLanguageSwitch(text) {
  if (!text || typeof text !== 'string') return null;
  const t = canonical(unquoted(text));
  const fullUz = new RegExp(`^\\s*(?:(?:in|faqat)\\s+)?${UZ_TARGET}(?:\\s+(?:please|iltimos))?[.!?\\s]*$`, 'i');
  const fullEn = new RegExp(`^\\s*(?:(?:in|faqat)\\s+)?${EN_TARGET}(?:\\s+(?:please|iltimos))?[.!?\\s]*$`, 'i');
  if (fullUz.test(t)) return 'uz';
  if (fullEn.test(t)) return 'en';

  const clauses = t.split(/[.!?;,\n]+|\bbut\b|\blekin\b/i);
  let found = null;
  for (const clause of clauses) {
    if (TRANSLATION.test(clause)) continue;
    if (NEG_UZ.test(clause) || NEG_EN.test(clause)) continue;
    const candidates = [];
    const uzPatterns = [
      new RegExp(`\\b${UZ_TARGET}\\s+${UZ_ACTION}`, 'i'),
      new RegExp(`\\b(?:speak|talk|respond|reply|answer|continue|switch|write|explain)\\b(?:\\s+\\w+){0,4}?\\s+${UZ_TARGET}\\b`, 'i'),
      new RegExp(`\\b(?:use)\\s+${UZ_TARGET}\\b`, 'i'),
      new RegExp(`\\b${UZ_TARGET}\\s+(?:please|iltimos)\\b`, 'i'),
      new RegExp(`\\b(?:nega|why)\\b.*?${UZ_TARGET}.*?(?:gapir|speak|respond|reply)`, 'i')
    ];
    const enPatterns = [
      new RegExp(`\\b${EN_TARGET}\\s+${UZ_ACTION}`, 'i'),
      new RegExp(`\\b(?:speak|talk|respond|reply|answer|continue|switch|write|explain)\\b(?:\\s+\\w+){0,4}?\\s+${EN_TARGET}\\b`, 'i'),
      new RegExp(`\\b(?:use)\\s+${EN_TARGET}\\b`, 'i'),
      new RegExp(`\\b${EN_TARGET}\\s+(?:please|iltimos)\\b`, 'i'),
      new RegExp(`\\b(?:nega|why)\\b.*?${EN_TARGET}.*?(?:gapir|speak|respond|reply)`, 'i')
    ];
    for (const p of uzPatterns) {
      const m = p.exec(clause);
      if (m) candidates.push({ idx: m.index, lang: 'uz' });
    }
    for (const p of enPatterns) {
      const m = p.exec(clause);
      if (m) candidates.push({ idx: m.index, lang: 'en' });
    }
    if (candidates.length > 0) {
      candidates.sort((a, b) => b.idx - a.idx);
      found = candidates[0].lang;
    }
  }
  return found;
}

export function lexicalFrame(text) {
  const ts = tokens(text);
  if (!ts.length || (ts.length <= 2 && ts.every(t => NEUTRAL.has(t)))) {
    return null;
  }
  let uz = 0;
  let en = 0;
  for (const t of ts) {
    if (UZ_WORDS.has(t)) uz++;
    if (EN_WORDS.has(t)) en++;
  }
  if (uz >= 2 && uz >= en) return 'uz';
  if (uz === 1 && en === 0 && ['salom', 'charchadim', 'tushunmadim', 'qandaysiz'].includes(ts[0])) return 'uz';
  if (en >= 2 && en > uz) return 'en';
  return null;
}

export function detectMessageLanguage(text, currentLang = 'en') {
  if (!text || typeof text !== 'string') return currentLang;
  const explicit = detectExplicitLanguageSwitch(text);
  if (explicit) return explicit;

  const frame = lexicalFrame(text);
  if (frame) return frame;

  // Fallback for phonetic ASR approximations
  const lower = text.toLowerCase().trim();
  const phoneticUzbek = (lower.match(/\b(make a feedback bear|mega feedback bear|not came each in|nut came each in|slam can dies|slam can die says|is back cha|rock mat|gap lash|mening|meaning|so lom|suh lom)\b/gi) || []).length;
  if (phoneticUzbek > 0) return 'uz';

  return currentLang;
}

router.get('/status', (_req, res) => {
  const isAvailable = Boolean(process.env.GEMINI_API_KEY);
  res.json({
    available: isAvailable,
    assistantIdentity: 'Cishya AI',
    defaultLanguage: 'en',
    supportedLanguages: ['en', 'uz'],
    model: CANDIDATE_MODELS[0],
    message: isAvailable
      ? 'Cishya AI conversational partner is active.'
      : 'Conversational partner requires GEMINI_API_KEY configuration.',
  });
});

import fs from 'node:fs';
import path from 'node:path';

let platformKb = null;
try {
  const kbPath = path.resolve(process.cwd(), 'voice_service/cishya_platform_kb.json');
  if (fs.existsSync(kbPath)) {
    platformKb = JSON.parse(fs.readFileSync(kbPath, 'utf8'));
  }
} catch (e) {}

router.post('/chat', async (req, res) => {
  try {
    const { message, history = [], topic = {}, lang = 'en', mode } = req.body || {};

    const trimmedMessage = typeof message === 'string' ? message.trim() : '';
    if (!trimmedMessage) {
      return res.status(400).json({
        success: false,
        error: 'empty_message',
        message: 'Candidate message cannot be empty.',
      });
    }

    const lowerMsg = trimmedMessage.toLowerCase();
    let sessionMode = mode || 'casual';
    if (
      sessionMode === 'casual' &&
      /\b(part\s+1|part\s+one|part\s+bir|ielts\s+savol|savol\s+bering|savol\s+ber|savollarni\s+mashq)\b/i.test(lowerMsg)
    ) {
      sessionMode = 'ielts_part1_assisted';
    }

    // Automatic language detection & explicit language switch
    let effectiveLang = detectMessageLanguage(trimmedMessage, lang || 'en');

    // Rule: In ielts_part1_assisted mode, if previous language was Uzbek and candidate answers in English,
    // maintain Uzbek coaching frame rather than dropping to plain English!
    if (sessionMode === 'ielts_part1_assisted' && lang === 'uz') {
      const explicit = detectExplicitLanguageSwitch(trimmedMessage);
      if (explicit !== 'en') {
        effectiveLang = 'uz';
      }
    }

    const detectedLanguageChange = effectiveLang !== lang ? effectiveLang : null;
    const isUzbek = effectiveLang === 'uz';

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({
        success: false,
        isGuidedFallback: true,
        detectedLanguageChange,
        effectiveLanguage: effectiveLang,
        fallbackNote: 'AI dialogue unavailable (no API key configured). Using guided practice mode.',
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    // Bound conversation history to the last 6 turns (3 candidate, 3 AI)
    const boundedHistory = Array.isArray(history)
      ? history.slice(-6).map((m) => ({
          role: m.sender === 'candidate' ? 'user' : 'model',
          text: (m.text || '').slice(0, 500),
        }))
      : [];

    const turnId = `turn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const turnControl = {
      schema_version: 2,
      turn_id: turnId,
      generation_id: 1,
      conversation_language: effectiveLang,
      mode: sessionMode,
      voice_id: 'cishya_original_v1',
    };

    let basePolicy = '';
    try {
      basePolicy = fs.readFileSync(path.resolve(process.cwd(), 'prompts/conversation_system.txt'), 'utf8');
    } catch (e) {
      try {
        basePolicy = fs.readFileSync(path.resolve(__dirname, '../../prompts/conversation_system.txt'), 'utf8');
      } catch (err) {}
    }

    const kbContext = platformKb?.records ? JSON.stringify(platformKb.records) : '[]';

    const systemInstruction = `${basePolicy || 'You are Cishya AI, the conversational partner and IELTS speaking coach.'}

TRUSTED_TURN_CONTROL:
${JSON.stringify(turnControl, null, 2)}

PLATFORM_EVIDENCE_DATA:
${kbContext}

CRITICAL LANGUAGE MANDATE:
The trusted turn conversation_language is strictly "${effectiveLang}".
${isUzbek ? `Write 100% natural, warm, conversational Uzbek (using proper Oʻ/oʻ, Gʻ/gʻ, and tutuq belgisi ʼ).
DO NOT reply in English. An English response or greeting during an Uzbek turn is strictly forbidden.
For empathy turns (e.g. "Bugun ancha charchadim"), reply warmly and supportively in Uzbek (e.g. "Tushunarli. Bugun ancha charchagan ekansiz. Keling, suhbatni yengilroq mavzudan boshlaymiz...").` : `Speak clear, warm British English with comfortable pacing.`}
STRICTLY PLAIN SPOKEN TEXT ONLY: NEVER output markdown formatting (no asterisks, no hashes, no backticks). NEVER output bracketed emotional tags.`;

    const formattedContents = [
      ...boundedHistory.map((h) => ({
        role: h.role,
        parts: [{ text: h.text }],
      })),
      {
        role: 'user',
        parts: [{ text: trimmedMessage.slice(0, 1000) }],
      },
    ];

    let replyText = null;
    let precomputedSegments = null;
    let modelUsed = null;

    for (const model of CANDIDATE_MODELS) {
      try {
        const generatePromise = ai.models.generateContent({
          model,
          contents: formattedContents,
          config: {
            systemInstruction,
            temperature: 0.65,
            maxOutputTokens: 600,
          },
        });

        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Model timeout after 8000ms')), 8000)
        );

        const response = await Promise.race([generatePromise, timeoutPromise]);

        if (response?.text) {
          replyText = response.text.trim();

          // If the model returned a structured JSON plan (schema v2) as instructed by conversation_system.txt
          let parsedPlan = null;
          try {
            const cleanedJson = replyText.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();
            const firstBrace = cleanedJson.indexOf('{');
            const lastBrace = cleanedJson.lastIndexOf('}');
            if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
              parsedPlan = JSON.parse(cleanedJson.slice(firstBrace, lastBrace + 1));
            }
          } catch (e) {}

          if (parsedPlan && typeof parsedPlan.display_text === 'string' && parsedPlan.display_text.trim()) {
            replyText = parsedPlan.display_text.trim();
            if (Array.isArray(parsedPlan.segments) && parsedPlan.segments.length > 0) {
              precomputedSegments = parsedPlan.segments;
            }
          } else {
            // Robust regex fallback if JSON output was truncated
            const dtMatch = replyText.match(/"display_text"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"/);
            if (dtMatch && dtMatch[1]) {
              replyText = dtMatch[1].replace(/\\"/g, '"').replace(/\\\\/g, '\\').trim();
            }
          }

          // Strip bracketed emotion tags and excessive markdown hashes/asterisks
          replyText = replyText
            .replace(/\[(?:smile|laugh|breath|chuckle|pause|sigh|giggle)\]/gi, '')
            .replace(/[*#`~]/g, '')
            .replace(/\s+/g, ' ')
            .trim();

          const enProseCount = (replyText.toLowerCase().match(/\b(the|and|is|are|you|we|can|will|sure|of course|let's|let us|i will|how are you|how can i|what would you like|to speak|in uzbek)\b/gi) || []).length;
          const uzProseCount = (replyText.toLowerCase().match(/\b(salom|albatta|jon deb|gaplashamiz|qilamiz|yaxshi|tushundim|ha|mayli|xop|bo['ʻ`]?ladi|nima|qanday|charchagan|bugun)\b/gi) || []).length;

          // Reject English prose if turn language is strictly Uzbek
          if (effectiveLang === 'uz' && enProseCount >= 2 && enProseCount > uzProseCount) {
            console.warn('[practice-partner] Model generated English during Uzbek turn. Enforcing authentic Uzbek.');
            replyText = (/charcha|tired/i.test(trimmedMessage))
              ? "Tushunarli. Bugun ancha charchagan ekansiz. Keling, suhbatni yengilroq mavzudan boshlaymiz, nima haqida gaplashamiz?"
              : "Albatta, jon deb oʻzbek tilida gaplashamiz! Bugun qanday mavzuda fikr almashamiz?";
            precomputedSegments = null;
          }

          const replyLang = detectMessageLanguage(replyText, effectiveLang);
          const finalLang = (effectiveLang === 'uz' || replyLang === 'uz') ? 'uz' : 'en';

          if (finalLang === 'uz') {
            replyText = normalizeUzbek(replyText);
          }
          modelUsed = model;
          break;
        }
      } catch (err) {
        console.warn(`[practice-partner] Model ${model} notice (${err.message}). Trying next...`);
      }
    }

    const replyLang = replyText ? detectMessageLanguage(replyText, effectiveLang) : effectiveLang;
    const finalLang = (effectiveLang === 'uz' || replyLang === 'uz') ? 'uz' : 'en';

    if (!replyText) {
      return res.json({
        success: false,
        isGuidedFallback: true,
        detectedLanguageChange: finalLang !== lang ? finalLang : null,
        effectiveLanguage: finalLang,
        fallbackNote: 'AI model temporarily unavailable. Switched to guided practice follow-up.',
      });
    }

    // Build Blueprint SpeechPlan with multi-segment code-switching
    let segments = [];
    if (precomputedSegments && precomputedSegments.length > 0) {
      segments = precomputedSegments;
    } else {
      const quotedQuestionMatch = replyText.match(/^(.*?)(["“][^"”]{4,}\??["”])(.*)$/s);
      if (finalLang === 'uz' && quotedQuestionMatch) {
        const before = quotedQuestionMatch[1].trim();
        const question = quotedQuestionMatch[2].replace(/^["“]|["”]$/g, '').trim();
        const after = quotedQuestionMatch[3].trim();
        if (before) segments.push({ text: before + ' ', lang: 'uz', kind: 'coaching' });
        segments.push({ text: question, lang: 'en', kind: 'practice_question' });
        if (after) segments.push({ text: ' ' + after, lang: 'uz', kind: 'coaching' });
      } else {
        segments.push({ text: replyText, lang: finalLang, kind: 'chat' });
      }
    }

    const matchedEvidenceIds = [];
    if (/who are you|kimsiz/i.test(lowerMsg)) matchedEvidenceIds.push('kb-identity');
    if (/cishya|platform/i.test(lowerMsg)) matchedEvidenceIds.push('kb-platform-overview');
    if (/30\s*(?:min|daqiqa)|vaqt/i.test(lowerMsg)) matchedEvidenceIds.push('kb-casual-30min');
    if (/part\s*1|rejim|mode/i.test(lowerMsg)) matchedEvidenceIds.push('kb-speaking-modes');
    if (/feedback|mezon|ball/i.test(lowerMsg)) matchedEvidenceIds.push('kb-feedback-criteria');

    const speechPlan = {
      schema_version: 1,
      turn_id: `t_${Date.now()}`,
      conversation_language: finalLang,
      mode: sessionMode,
      voice_id: 'cishya_original_v1',
      emotion: 'warm',
      display_text: replyText,
      segments,
      platform_evidence_ids: matchedEvidenceIds,
    };

    return res.json({
      success: true,
      reply: replyText,
      speechPlan,
      sessionMode,
      modelUsed,
      detectedLanguageChange: finalLang !== lang ? finalLang : null,
      effectiveLanguage: finalLang,
      isGuidedFallback: false,
    });
  } catch (err) {
    console.error('[practice-partner] Error:', err.message);
    return res.json({
      success: false,
      isGuidedFallback: true,
      fallbackNote: 'Guided practice fallback active due to network error.',
      error: err.message,
    });
  }
});

export default router;
