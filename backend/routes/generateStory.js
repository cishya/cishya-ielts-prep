import express from 'express';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();

const CANDIDATE_MODELS = [
  process.env.GEMINI_MODEL || 'gemini-3.8-flash',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-flash-lite-latest',
];

router.post('/', async (req, res) => {
  const { archetype, category, whoOrWhat, turningPoint, outcome, quickNotes } = req.body || {};

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'configuration_required',
      message: 'GEMINI_API_KEY is not set in backend/.env',
    });
  }

  const prompt = `You are a certified senior IELTS Speaking Examiner and speech coach.
The candidate is preparing their custom Part 2 story for the IELTS exam under the archetype: "${archetype || 'Personal Narrative'}" (${category || 'Experience'}).

The candidate has provided the ESSENTIAL facts from their life experience:
- Who / What this is about: "${whoOrWhat || 'A pivotal project or inspiring individual'}"
- The turning point / challenge / crisis: "${turningPoint || 'An unexpected hurdle or bottleneck'}"
- The resolution & lesson / takeaway: "${outcome || 'Overcoming the challenge and gaining invaluable insight'}"
${quickNotes ? `- Candidate notes/details: "${quickNotes}"` : ''}

TASK:
Craft a comprehensive, Band 8.5–9.0 spoken narrative that naturally delivers between 1.5 and 2 minutes of fluent English (210 to 250 words total).
Structure the story into the 5-stage Chameleon IELTS framework:
1. Hook: Engaging 1-sentence opening that directly addresses typical Part 2 cue cards.
2. Context: Rich background setting (who, when, where, why) using natural discourse connectives.
3. Turning Point: High-stakes conflict or critical bottleneck that tested resolve.
4. Resolution: How the challenge was systematically overcome with composure and action.
5. Takeaway: Deep philosophical reflection, personal moral, and lasting influence.

Return valid JSON ONLY (no markdown formatting, no code fences):
{
  "corePersona": "Concise 1-sentence summary of the main anchor person, project, or setting",
  "pipeline": {
    "hook": "1-sentence opening hook",
    "context": "2-3 sentences background context (~40-50 words)",
    "turningPoint": "2-3 sentences crisis / turning point (~45-55 words)",
    "resolution": "2-3 sentences resolution (~45-55 words)",
    "takeaway": "2-3 sentences lasting moral takeaway (~40-50 words)"
  },
  "masterScript": "Complete fluid 2-minute monologue connecting all 5 stages with sophisticated Band 8.5+ vocabulary, natural pauses, and varied grammatical structures (210-250 words total).",
  "band8Vocab": [
    {
      "phrase": "e.g. left an indelible mark",
      "type": "Idiom / Collocation",
      "meaning": "Clear definition",
      "example": "How it was used in this script"
    }
  ]
}`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const modelsToTry = Array.from(new Set(CANDIDATE_MODELS));

    let lastError = null;
    for (const model of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            temperature: 0.75,
          },
        });

        const text = response.text?.trim();
        if (text) {
          const parsed = JSON.parse(text);
          return res.json({ success: true, story: parsed, modelUsed: model });
        }
      } catch (err) {
        lastError = err;
        console.warn(`[generateStory] Model ${model} failed, trying next...`, err.message);
      }
    }

    throw lastError || new Error('All candidate models failed');
  } catch (err) {
    console.error('[generateStory] Generation failed:', err);
    res.status(500).json({ error: 'generation_failed', message: err.message });
  }
});

export default router;
