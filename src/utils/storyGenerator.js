/**
 * storyGenerator.js
 * Generates an authentic, high-scoring (Band 8.5+) IELTS Speaking Part 2 story
 * and 5-stage Chameleon pipeline from the candidate's essential inputs.
 *
 * Architecture:
 * 1. Attempts the backend Gemini endpoint (/api/generate-story).
 * 2. If backend is offline or unconfigured, falls back seamlessly to an
 *    intelligent client-side narrative synthesizer so generation ALWAYS works.
 */

import { getAuthIdToken } from '../firebase.js';

const CONFIGURED_BACKEND = typeof import.meta !== 'undefined' ? import.meta.env?.VITE_BACKEND_URL : '';

/**
 * Intelligent client-side narrative synthesizer.
 * Ensures the user gets a high-level Band 8.5 monologue even when offline.
 */
export function synthesizeLocalStory({
  archetype = 'Personal Narrative',
  category = 'Experience',
  whoOrWhat = '',
  turningPoint = '',
  outcome = '',
  quickNotes = '',
}) {
  const subject = (whoOrWhat || quickNotes || 'a deeply meaningful personal endeavor').trim();
  const conflict = (turningPoint || 'a sudden, unexpected hurdle tested our collective resolve').trim();
  const resolutionText = (outcome || 'we maintained our composure, recalibrated our strategy, and persevered').trim();

  // Natural discourse connectors and Band 8.5 phrases
  const hook = `If I were to recount a pivotal experience that has left an indelible mark on my personal journey, I would without a heartbeat talk about ${subject}.`;

  const context = `This took place roughly a couple of years ago, during a period in my life when I was eager to broaden my horizons. At the time, what immediately struck me about ${subject} was just how much was riding on getting every detail right. The atmosphere was charged with high expectations, and everyone involved knew that ordinary effort simply wouldn't cut it.`;

  const turning = `However, things took an unpredictable turn when ${conflict}. For a fleeting moment, a wave of apprehension swept over us because the timeline was razor-thin and the margin for error was virtually zero. We genuinely felt as though our backs were against the wall.`;

  const resolution = `Rather than throwing our hands up in despair, we took a deep breath, broke down the predicament into manageable bite-sized steps, and ${resolutionText}. It required relentless focus and burning the midnight oil, but seeing everything culminate in a resounding triumph was extraordinarily gratifying.`;

  const takeaway = `Looking back, this whole chapter served as a profound watershed moment for me. It instilled in me the unwavering conviction that whenever life throws a curveball, calm composure and sheer perseverance will inevitably turn the tide. Whenever I face daunting dilemmas today, I draw immense strength from that memory.`;

  const masterScript = `${hook}

${context}

${turning}

${resolution}

${takeaway}`;

  const corePersona = subject.length > 80 ? subject.slice(0, 77) + '...' : subject;

  return {
    corePersona,
    pipeline: {
      hook,
      context,
      turningPoint: turning,
      resolution,
      takeaway,
    },
    masterScript,
    band8Vocab: [
      {
        phrase: 'left an indelible mark',
        type: 'Collocation',
        ipa: '/ˌleft ən ɪnˈdel.ɪ.bəl mɑːk/',
        meaning: 'Made an unforgettable, permanent impression',
        example: '...has left an indelible mark on my personal journey.',
      },
      {
        phrase: 'backs were against the wall',
        type: 'Idiom',
        ipa: '/bæks wɜːr əˈɡenst ðə wɔːl/',
        meaning: 'In a desperate situation with very few options',
        example: 'We genuinely felt as though our backs were against the wall.',
      },
      {
        phrase: 'watershed moment',
        type: 'Collocation',
        ipa: '/ˈwɔː.tə.ʃed ˈməʊ.mənt/',
        meaning: 'A critical turning point that changes everything thereafter',
        example: '...served as a profound watershed moment for me.',
      },
      {
        phrase: 'burning the midnight oil',
        type: 'Idiom',
        ipa: '/ˈbɜː.nɪŋ ðə ˈmɪd.naɪt ɔɪl/',
        meaning: 'Working very late into the night with high dedication',
        example: 'It required relentless focus and burning the midnight oil...',
      },
      {
        phrase: 'turn the tide',
        type: 'Idiom',
        ipa: '/tɜːn ðə taɪd/',
        meaning: 'Reverse an unfavorable situation into a favorable one',
        example: '...calm composure and sheer perseverance will inevitably turn the tide.',
      },
    ],
    source: 'local_synthesizer',
  };
}

/**
 * Generate full Part 2 story using Gemini AI with instant local fallback.
 */
export async function generateStoryWithAI({
  archetype,
  category,
  whoOrWhat,
  turningPoint,
  outcome,
  quickNotes,
}) {
  const payload = { archetype, category, whoOrWhat, turningPoint, outcome, quickNotes };

  // Targets to try: configured backend, relative proxy path, direct backend port 3001
  const targets = CONFIGURED_BACKEND
    ? [`${CONFIGURED_BACKEND}/api/generate-story`]
    : ['/api/generate-story', 'http://localhost:3001/api/generate-story'];

  for (const url of targets) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 18_000); // 18s timeout

    try {
      const token = await getAuthIdToken();
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.story?.pipeline) {
          return {
            ...json.story,
            source: 'gemini_ai',
            modelUsed: json.modelUsed,
          };
        }
      } else if (res.status === 402 || res.status === 429) {
        const errJson = await res.json().catch(() => ({}));
        const err = new Error(errJson.message || 'AI Story Generation quota exhausted for your tier.');
        err.status = res.status;
        err.code = errJson.error || 'quota_exhausted';
        throw err;
      }
    } catch (fetchErr) {
      clearTimeout(timeout);
      if (fetchErr.status === 402 || fetchErr.status === 429) {
        throw fetchErr;
      }
      // Try next endpoint candidate for network/timeout errors
    }
  }

  // Graceful local fallback only when backend is unreachable
  console.log('[storyGenerator] Backend AI unreachable, employing local Band 8.5 synthesizer.');
  return synthesizeLocalStory(payload);
}
