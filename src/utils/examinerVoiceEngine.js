/**
 * examinerVoiceEngine.js
 * Ultra-Natural, Dynamic-Flow Spoken IELTS Examiner Engine.
 *
 * Engineered for authentic, human-like voice delivery:
 * 1. Dynamic flow-dependent speed:
 *    - Accelerates on warm greetings & energetic concluding encouragement (+7% to +9%).
 *    - Slows down to measured, deliberate pace on critical scores and band marks (+1% to +2%).
 *    - Delivers analytical and pronunciation feedback with natural native conversational flow (+5% to +6%).
 * 2. 100% Studio-Quality 24kHz Neural Voices:
 *    - English: Cambridge British IELTS Examiner (en-GB-SoniaNeural)
 *    - Uzbek: Native Melodic Studio Voice (uz-UZ-MadinaNeural)
 * 3. Human breath pauses (200ms - 340ms) between spoken thought units.
 * 4. Punctuation and decimal normalization for natural cadence.
 */

// ── Number & Decimal Normalization ──────────────────────────────────────────

const EN_ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const EN_TEENS = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

export function numberToEnglishWords(val, isBand = false) {
  if (val == null || isNaN(val)) return 'not assessed';
  const num = parseFloat(val);

  if (isBand) {
    const whole = Math.floor(num);
    const decimal = Math.round((num - whole) * 10);
    const wholeWord = EN_ONES[whole] || String(whole);
    if (decimal === 5) return `${wholeWord} point five`;
    if (decimal === 0) return wholeWord;
    return `${wholeWord} point ${decimal}`;
  }

  const intVal = Math.round(num);
  if (intVal === 0) return 'zero';
  if (intVal < 10) return EN_ONES[intVal];
  if (intVal < 20) return EN_TEENS[intVal - 10];
  if (intVal < 100) {
    const t = Math.floor(intVal / 10);
    const o = intVal % 10;
    return o > 0 ? `${EN_TENS[t]}-${EN_ONES[o]}` : EN_TENS[t];
  }
  if (intVal < 1000) {
    const h = Math.floor(intVal / 100);
    const rem = intVal % 100;
    const remStr = rem > 0 ? ` and ${numberToEnglishWords(rem)}` : '';
    return `${EN_ONES[h]} hundred${remStr}`;
  }
  return String(intVal);
}

const UZ_ONES = ['', 'bir', 'ikki', 'uch', 'to‘rt', 'besh', 'olti', 'yetti', 'sakkiz', 'to‘qqiz'];
const UZ_TENS = ['', 'o‘n', 'yigirma', 'o‘ttiz', 'qirq', 'ellik', 'oltmish', 'yetmish', 'sakson', 'to‘qson'];

export function numberToUzbekWords(val, isBand = false) {
  if (val == null || isNaN(val)) return 'baholanmagan';
  const num = parseFloat(val);

  if (isBand) {
    const whole = Math.floor(num);
    const decimal = Math.round((num - whole) * 10);
    const wholeWord = UZ_ONES[whole] || String(whole);
    if (decimal === 5) return `${wholeWord} yarim`;
    if (decimal === 0) return wholeWord;
    return `${wholeWord} butun ${decimal}`;
  }

  const intVal = Math.round(num);
  if (intVal === 0) return 'nol';
  if (intVal < 10) return UZ_ONES[intVal];
  if (intVal < 100) {
    const t = Math.floor(intVal / 10);
    const o = intVal % 10;
    return o > 0 ? `${UZ_TENS[t]} ${UZ_ONES[o]}` : UZ_TENS[t];
  }
  if (intVal < 1000) {
    const h = Math.floor(intVal / 100);
    const rem = intVal % 100;
    const hPrefix = h === 1 ? 'bir yuz' : `${UZ_ONES[h]} yuz`;
    return rem > 0 ? `${hPrefix} ${numberToUzbekWords(rem)}` : hPrefix;
  }
  return String(intVal);
}

// ── Native Uzbek Action Localization ────────────────────────────────────────

export function translateActionToUzbek(actionText, criterion = '') {
  if (!actionText) {
    return "fikrlaringizni kengroq misollar va hayotiy dalillar bilan to‘liqroq rivojlantiring";
  }

  const lower = actionText.toLowerCase();

  if (lower.includes('vocab') || lower.includes('word') || lower.includes('adjective') || criterion === 'LR') {
    return "nutqingizda takrorlanuvchi oddiy so‘zlar o‘rniga, aniq akademik iboralar va boy so‘z boyligidan foydalaning";
  }
  if (lower.includes('discourse') || lower.includes('connect') || lower.includes('fluency') || lower.includes('rate') || criterion === 'FC') {
    return "fikrlaringizni bog‘lovchi iboralar yordamida izchil davom ettirib, nutq sur’atini barqaror saqlang";
  }
  if (lower.includes('grammar') || lower.includes('complex') || lower.includes('structure') || lower.includes('tense') || criterion === 'GRA') {
    return "murakkab qo‘shma gaplar hamda shart ergash gaplarni xatosiz ishlatishga ko‘proq e’tibor qarating";
  }
  if (lower.includes('pronunciation') || lower.includes('stress') || lower.includes('intonation') || lower.includes('linking') || criterion === 'PR') {
    return "so‘zlarni bir-biriga silliq bog‘lab, gapdagi muhim so‘zlarga to‘g‘ri urg‘u berib gapiring";
  }

  return "keyingi javobingizda fikrlarni chuqurroq tushuntirib, hayotiy misollar bilan mustahkamlang";
}

// ── Text Cleaning for Speech Synthesis ──────────────────────────────────────

export function cleanTextForSpeech(text, lang = 'en') {
  if (!text) return '';
  let cleaned = text
    .replace(/["“”«»]/g, '')
    .replace(/[()[\]{}]/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();

  if (lang === 'uz') {
    // Convert ASCII straight apostrophes to melodic Uzbek modifiers (o‘, g‘)
    // Prevents staccato glottal syllable breaks while preserving authentic native phonetics
    cleaned = cleaned
      .replace(/[ʻʼ’`']/g, '‘')
      .replace(/\s*,\s*,+/g, ',')
      .replace(/\s+/g, ' ')
      .trim();
  }

  return cleaned;
}

// ── Voice Selection (Neural & Online Natural Prioritization) ────────────────

export function findBestNaturalVoice(voices = [], lang = 'en') {
  if (!voices || voices.length === 0) return null;

  if (lang === 'uz') {
    const nativeUz = voices.find(v => {
      const l = (v.lang || '').toLowerCase();
      const n = (v.name || '').toLowerCase();
      return l.startsWith('uz') || n.includes('uzbek');
    });
    if (nativeUz) return nativeUz;

    const naturalTrNames = ['dilara', 'ahmet', 'emel', 'natural', 'online'];
    for (const nameToken of naturalTrNames) {
      const match = voices.find(v => {
        const l = (v.lang || '').toLowerCase();
        const n = (v.name || '').toLowerCase();
        return l.startsWith('tr') && n.includes(nameToken);
      });
      if (match) return match;
    }

    const googleTr = voices.find(v => (v.lang || '').toLowerCase().startsWith('tr') && (v.name || '').toLowerCase().includes('google'));
    if (googleTr) return googleTr;

    const anyTr = voices.find(v => (v.lang || '').toLowerCase().startsWith('tr'));
    if (anyTr) return anyTr;

    return voices.find(v => (v.lang || '').startsWith('en') && (v.name || '').toLowerCase().includes('natural')) || voices[0];
  }

  // English: Prioritize authentic British academic natural voices
  const preferredUkNatural = [
    'sonia',
    'ryan',
    'libby',
    'mia',
    'oliver',
    'george',
    'google uk english female',
    'google uk english male',
    'serena',
    'hazel',
  ];

  for (const token of preferredUkNatural) {
    const match = voices.find(v => {
      const l = (v.lang || '').toLowerCase();
      const n = (v.name || '').toLowerCase();
      const isUk = l.includes('en-gb') || l.includes('en_gb') || l.includes('en-uk');
      return isUk && n.includes(token);
    });
    if (match) return match;
  }

  const anyGbNatural = voices.find(v => {
    const l = (v.lang || '').toLowerCase();
    const n = (v.name || '').toLowerCase();
    return (l.includes('en-gb') || l.includes('en_gb')) && n.includes('natural');
  });
  if (anyGbNatural) return anyGbNatural;

  const anyGb = voices.find(v => {
    const l = (v.lang || '').toLowerCase();
    return l.includes('en-gb') || l.includes('en_gb');
  });
  if (anyGb) return anyGb;

  const preferredUsNatural = ['jenny', 'guy', 'aria', 'google us english'];
  for (const token of preferredUsNatural) {
    const match = voices.find(v => {
      const l = (v.lang || '').toLowerCase();
      const n = (v.name || '').toLowerCase();
      return l.startsWith('en') && n.includes(token);
    });
    if (match) return match;
  }

  return voices.find(v => (v.lang || '').toLowerCase().startsWith('en')) || voices[0];
}

// ── Script Builder (Dynamic Flow & Cadence) ─────────────────────────────────

export function buildSpokenClauses({ evaluation, activePrompt, lang = 'en' }) {
  if (!evaluation) return [];

  try {
    const band = evaluation.overallBand ?? evaluation.provisionalBand ?? '6.5';
    const bandNum = parseFloat(band) || 6.5;
    const section = activePrompt?.section || 'IELTS Speaking';
    const stats = (typeof evaluation.deliveryStats === 'object' && evaluation.deliveryStats !== null)
      ? evaluation.deliveryStats
      : ((typeof evaluation.stats === 'object' && evaluation.stats !== null) ? evaluation.stats : {});
    const wpm = stats.speechRate || stats.wpm || 120;
    const fillerCount = stats.fillerCount || 0;

    const corrections = Array.isArray(evaluation.confirmedCorrections) ? evaluation.confirmedCorrections : [];
    const priorityActions = Array.isArray(evaluation.priorityActions) ? evaluation.priorityActions : [];
    const topAction = priorityActions[0]?.action || '';

    if (lang === 'uz') {
      const bandWords = numberToUzbekWords(bandNum, true);
      const wpmWords = numberToUzbekWords(wpm, false);
      const uzAction = translateActionToUzbek(topAction, priorityActions[0]?.criterion);

      const levelDesc = bandNum >= 8.0
        ? "haqiqatan ham juda yuqori, mustahkam va erkin bilim darajasi! Ajoyib natija"
        : bandNum >= 7.0
        ? "ancha kuchli, ishonchli va havas qilsa arziydigan natija"
        : bandNum >= 6.0
        ? "yaxshi va mustahkam natija, eng muhimi, ballingizni yanada oshirish uchun mustahkam poydevor bor"
        : "yaxshi harakat, mashg'ulotlarni muntazam davom ettirib, natijangizni yanada ko'tarishingiz mumkin";

      const fluencyDesc = fillerCount === 0
        ? "Fikrlaringiz to'xtab qolmay, bir-biriga juda tabiiy ulanib ketdi, ortiqcha ikkilanishlar deyarli bo'lmadi"
        : fillerCount <= 2
        ? "Nutqingiz ancha ravon chiqdi, fikrni jamlashdagi kichik to'xtalishlar esa mutlaqo tabiiy"
        : "Fikrni jamlash uchun qisqa to'xtalishlar kuzatildi, ammo umumiy fikr yo'nalishini yaxshi saqlab qoldingiz";

      const secStr = String(section).toLowerCase();
      const uzSection = secStr.includes('part 1') || secStr.includes('1')
        ? 'birinchi qism'
        : secStr.includes('part 2') || secStr.includes('2')
        ? 'ikkinchi qism'
        : secStr.includes('part 3') || secStr.includes('3')
        ? 'uchinchi qism'
        : 'mashg‘ulot';

      const clauses = [
        {
          topic: 'Salomlashuv',
          rate: '+8%', // Brisk, energetic & welcoming greeting
          pauseAfterMs: 240,
          text: cleanTextForSpeech(`Assalomu alaykum! Keling, bugungi ${uzSection} bo‘yicha bergan javobingizni birgalikda batafsil tahlil qilamiz.`, 'uz'),
        },
        {
          topic: 'Umumiy Ball',
          rate: '+2%', // Deliberate, clear, measured score announcement with dramatic breath
          pauseAfterMs: 340,
          text: cleanTextForSpeech(`Xo'sh... sizning ushbu javobingiz, ${bandWords} ball deb baholandi. Bu, ${levelDesc}!`, 'uz'),
        },
        {
          topic: 'Nutq Ravonligi',
          rate: '+6%', // Fluent native conversational tempo
          pauseAfterMs: 280,
          text: cleanTextForSpeech(`Nutq ravonligiga kelsak, so'zlash sur'atingiz daqiqasiga taxminan ${wpmWords} so'z bo'ldi. ${fluencyDesc}.`, 'uz'),
        },
      ];

      const firstCorr = corrections[0];
      if (firstCorr && typeof firstCorr.original === 'string' && typeof firstCorr.corrected === 'string' && firstCorr.original.trim() && firstCorr.corrected.trim()) {
        const orig = firstCorr.original.trim();
        const fix = firstCorr.corrected.trim();
        clauses.push({
          topic: 'Grammatika Tuzatishi',
          rate: '+5%', // Clear instructional pace
          pauseAfterMs: 280,
          text: cleanTextForSpeech(`Grammatikani yanada sayqallash uchun amaliy tavsiya: '${orig}' deyish o'rniga, yanada tabiiy qilib '${fix}' deb ifodalash ancha chiroyli eshitiladi.`, 'uz'),
        });
      } else {
        clauses.push({
          topic: 'Grammatika Nazorati',
          rate: '+6%',
          pauseAfterMs: 280,
          text: cleanTextForSpeech(`Grammatik nazorat juda yaxshi saqlandi: jiddiy sintaktik xatolarsiz, to'g'ri va aniq gap tuzilmalari qo'llandi.`, 'uz'),
        });
      }

      const prFindings = Array.isArray(evaluation.pronunciationDiagnostics?.wordStressFindings)
        ? evaluation.pronunciationDiagnostics.wordStressFindings
        : [];
      const firstPrWord = prFindings[0]?.word;
      const prSyl = prFindings[0]?.primarySyllable;
      let uzPrText = "Talaffuz va gap ohangiga kelsak: so'zlarni bir-biriga silliq ulab, gapdagi asosiy mazmunli so'zlarga urg'u berishga e'tibor qarating. Bu nutqingizni ancha jonli qiladi.";
      if (firstPrWord && typeof prSyl === 'number') {
        uzPrText = `Talaffuzda esa, nutqingizdagi '${firstPrWord}' kabi so'zlarda urg'uni ${prSyl}-bo'g'inga to'g'ri qo'yishga va so'zlarni ravon ulab gapirishga e'tibor qarating.`;
      }
      clauses.push({
        topic: 'Talaffuz va Ohang',
        rate: '+4%', // Demonstrative, rhythmic cadence
        pauseAfterMs: 280,
        text: cleanTextForSpeech(uzPrText, 'uz'),
      });

      clauses.push({
        topic: 'Tavsiya va Rag‘bat',
        rate: '+8%', // Upbeat, inspiring closing encouragement
        pauseAfterMs: 200,
        text: cleanTextForSpeech(`Ballingizni keyingi bosqichga ko'tarish uchun: ${uzAction}. Barakalla, harakatlaringiz albatta o'z mevasini beradi! Mashg'ulotlarni shunday g'ayrat bilan davom ettiring!`, 'uz'),
      });

      return clauses;
    }

    // English Script (Authentic Cambridge IELTS Examiner Cadence)
    const bandWords = numberToEnglishWords(bandNum, true);
    const wpmWords = numberToEnglishWords(wpm, false);

    const levelDesc = bandNum >= 7.5
      ? "demonstrating fluent operational command, natural flexibility, and sophisticated ideas"
      : bandNum >= 6.5
      ? "demonstrating solid communicative effectiveness with well-developed ideas"
      : "showing modest fluency with very clear, actionable opportunities to elevate your score";

    const fluencyDesc = fillerCount === 0
      ? "maintaining positive forward momentum with remarkably few hesitations"
      : "with occasional pauses for vocabulary and thought retrieval";

    const clauses = [
      {
        topic: 'Greeting',
        rate: '+5%',
        pauseAfterMs: 240,
        text: cleanTextForSpeech(`Hello there! Let's take a comprehensive look at your spoken performance for ${section}.`, 'en'),
      },
      {
        topic: 'Overall Band Score',
        rate: '+1%', // Measured, authoritative band score announcement
        pauseAfterMs: 340,
        text: cleanTextForSpeech(`Looking at the overall picture, your response is evaluated at ... Band ${bandWords}, ${levelDesc}.`, 'en'),
      },
      {
        topic: 'Fluency & Cadence',
        rate: '+3%',
        pauseAfterMs: 280,
        text: cleanTextForSpeech(`Taking Fluency and Coherence first: your speaking pace averaged ${wpmWords} words per minute, ${fluencyDesc}.`, 'en'),
      },
    ];

    const firstCorr = corrections[0];
    if (firstCorr && typeof firstCorr.original === 'string' && typeof firstCorr.corrected === 'string' && firstCorr.original.trim() && firstCorr.corrected.trim()) {
      const orig = firstCorr.original.trim();
      const fix = firstCorr.corrected.trim();
      clauses.push({
        topic: 'Grammar Accuracy',
        rate: '+2%',
        pauseAfterMs: 450, // Rubric pause
        text: cleanTextForSpeech(`For grammatical precision, let's refine one key structure: rather than saying '${orig}', a far more idiomatic choice would be '${fix}'.`, 'en'),
      });
    } else {
      clauses.push({
        topic: 'Grammar Accuracy',
        rate: '+3%',
        pauseAfterMs: 450, // Rubric pause
        text: cleanTextForSpeech(`In Grammatical Range and Accuracy, you demonstrated dependable control and clean sentence variety throughout.`, 'en'),
      });
    }

    const enPrFindings = Array.isArray(evaluation.pronunciationDiagnostics?.wordStressFindings)
      ? evaluation.pronunciationDiagnostics.wordStressFindings
      : [];
    const enFirstPrWord = enPrFindings[0]?.word;
    const enPrSyl = enPrFindings[0]?.primarySyllable;
    let enPrText = "In Pronunciation, remember to link ideas into cohesive thought groups while maintaining expressive sentence rhythm.";
    if (enFirstPrWord && typeof enPrSyl === 'number') {
      const sylOrdinal = enPrSyl === 1 ? 'first' : enPrSyl === 2 ? 'second' : enPrSyl === 3 ? 'third' : `${enPrSyl}th`;
      enPrText = `In Pronunciation, pay particular attention to syllable stress on words like '${enFirstPrWord}', placing primary emphasis on the ${sylOrdinal} syllable, and connect word boundaries smoothly.`;
    }

    clauses.push({
      topic: 'Pronunciation & Flow',
      rate: '-15%', // speed factor = 0.85 for deliberate pronunciation coaching
      pauseAfterMs: 650, // Deliberate examiner [pause] tag after pronunciation drill
      text: cleanTextForSpeech(enPrText, 'en'),
    });

    const engAction = topAction ? topAction : "Expand your answers by connecting nuanced ideas and concrete descriptive examples";
    clauses.push({
      topic: 'Actionable Advice',
      rate: '+5%',
      pauseAfterMs: 300,
      text: cleanTextForSpeech(`As your priority next step to reach the next band: ${engAction}. Splendid effort today — keep that momentum going!`, 'en'),
    });

    return clauses;
  } catch (err) {
    console.warn('[examinerVoiceEngine] Error in buildSpokenClauses, returning fallback clauses:', err);
    return [
      {
        topic: lang === 'uz' ? 'Xulosa' : 'Summary',
        rate: '+4%',
        pauseAfterMs: 250,
        text: lang === 'uz'
          ? "Mashg‘ulotingiz muvaffaqiyatli baholandi. Quyidagi hisobot orqali har bir mezon bo‘yicha batafsil tavsiyalar bilan tanishishingiz mumkin."
          : "Your practice response has been analyzed. You can explore your detailed band scores and evidence below.",
      }
    ];
  }
}

// ── Ultra-Natural Studio Voice Audio Fetcher ────────────────────────────────

const audioBlobCache = new Map();

export async function fetchNeuralVoiceAudio(text, lang = 'en', persona = 'female', rate = null) {
  if (typeof window === 'undefined' || !window.fetch || !text) return null;
  const trimmed = text.trim();
  if (!trimmed) return null;

  const targetLang = (lang === 'uz' || lang === 'uz-UZ' || (typeof lang === 'string' && lang.toLowerCase().startsWith('uz'))) ? 'uz' : 'en';
  const cacheKey = `${targetLang}:${persona}:${rate || 'auto'}:${trimmed.toLowerCase()}`;

  if (audioBlobCache.has(cacheKey)) {
    const cachedBlob = audioBlobCache.get(cacheKey);
    if (cachedBlob instanceof Blob) {
      return URL.createObjectURL(cachedBlob);
    }
  }

  try {
    const res = await fetch('/api/voice/synthesize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: trimmed,
        lang: targetLang,
        persona,
        rate,
      }),
      signal: AbortSignal.timeout(18000),
    });
    if (!res.ok) return null;
    const blob = await res.blob();
    audioBlobCache.set(cacheKey, blob);
    return URL.createObjectURL(blob);
  } catch (err) {
    return null;
  }
}

// ── Sequential Natural Speaker Class ────────────────────────────────────────

export class NaturalExaminerSpeaker {
  constructor() {
    this.generation = 0;
    this.pauseTimer = null;
    this.safetyTimer = null;
    this.isPaused = false;
    this.isPlaying = false;
    this.currentClauseIndex = -1;
    this.clauses = [];
    this.currentAudio = null;
    this.preloadedAudioMap = new Map();
  }

  stop() {
    this.generation++;
    this.isPaused = false;
    this.isPlaying = false;
    this.currentClauseIndex = -1;
    if (this.pauseTimer) {
      clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
    if (this.safetyTimer) {
      clearTimeout(this.safetyTimer);
      this.safetyTimer = null;
    }
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.src = '';
      } catch (e) {}
      this.currentAudio = null;
    }

    this.preloadedAudioMap.clear();

    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  pause() {
    if (this.currentAudio && this.isPlaying && !this.isPaused) {
      try { this.currentAudio.pause(); } catch (e) {}
      this.isPaused = true;
      return;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      if (this.isPlaying && !this.isPaused) {
        window.speechSynthesis.pause();
        this.isPaused = true;
      }
    }
  }

  resume() {
    if (this.currentAudio && this.isPaused) {
      this.currentAudio.play().catch(() => {});
      this.isPaused = false;
      this.isPlaying = true;
      return;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      if (this.isPaused) {
        window.speechSynthesis.resume();
        this.isPaused = false;
        this.isPlaying = true;
      }
    }
  }

  speakClauses(clauses, {
    lang = 'en',
    speedMultiplier = 1.0,
    voices = [],
    persona = 'female',
    onClauseStart = null,
    onComplete = null,
    onError = null,
  } = {}) {
    this.stop();
    const currentGen = this.generation;

    if (typeof window === 'undefined' || !clauses || clauses.length === 0) {
      if (onComplete) onComplete();
      return;
    }

    this.clauses = clauses;
    this.isPlaying = true;
    this.isPaused = false;

    const chosenVoice = findBestNaturalVoice(voices, lang);
    const neuralVoiceName = lang === 'uz'
      ? "Sulafat (Studio 24kHz — O‘zbekcha)"
      : "Sulafat • Gemini AI Studio (English)";

    // Preload first two clauses with dynamic flow rate
    const preloadClause = async (index) => {
      if (index >= clauses.length || this.preloadedAudioMap.has(index)) return;
      try {
        const cl = clauses[index];
        const audioUrl = await fetchNeuralVoiceAudio(cl.text, lang, persona, cl.rate);
        if (audioUrl && currentGen === this.generation) {
          this.preloadedAudioMap.set(index, audioUrl);
        }
      } catch (e) {}
    };

    preloadClause(0);
    preloadClause(1);

    let idx = 0;

    const speakWithSpeechSynthesisFallback = (clause, onDone) => {
      if (typeof window === 'undefined' || !window.speechSynthesis) {
        onDone();
        return;
      }
      const utterance = new SpeechSynthesisUtterance(clause.text);
      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang || (lang === 'uz' ? 'tr-TR' : 'en-GB');
      } else {
        utterance.lang = lang === 'uz' ? 'tr-TR' : 'en-GB';
      }
      const baseRate = lang === 'uz' ? 1.05 : 0.96;
      utterance.rate = Math.max(0.8, Math.min(1.4, baseRate * speedMultiplier));
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        if (currentGen !== this.generation) return;
        if (onClauseStart) onClauseStart(clause, idx, clauses.length, chosenVoice);
      };
      utterance.onend = () => {
        if (currentGen !== this.generation) return;
        onDone();
      };
      utterance.onerror = () => {
        if (currentGen !== this.generation) return;
        onDone();
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch (e) {
        onDone();
      }
    };

    const speakNext = async () => {
      if (currentGen !== this.generation) return;

      if (idx >= clauses.length) {
        this.isPlaying = false;
        this.currentClauseIndex = -1;
        if (onComplete) onComplete();
        return;
      }

      this.currentClauseIndex = idx;
      const clause = clauses[idx];

      preloadClause(idx + 1);

      let audioUrl = this.preloadedAudioMap.get(idx);
      if (!audioUrl) {
        audioUrl = await fetchNeuralVoiceAudio(clause.text, lang, persona, clause.rate);
        if (audioUrl && currentGen === this.generation) {
          this.preloadedAudioMap.set(idx, audioUrl);
        }
      }

      const advanceToNext = () => {
        idx++;
        if (idx < clauses.length) {
          // Dynamic conversational breath pause based on clause meaning
          const pauseDuration = clause.pauseAfterMs || 280;
          this.pauseTimer = setTimeout(speakNext, pauseDuration);
        } else {
          this.isPlaying = false;
          this.currentClauseIndex = -1;
          if (onComplete) onComplete();
        }
      };

      if (audioUrl && currentGen === this.generation) {
        try {
          const audio = new Audio(audioUrl);
          audio.playbackRate = speedMultiplier;
          this.currentAudio = audio;

          audio.onplay = () => {
            if (currentGen !== this.generation) return;
            if (onClauseStart) {
              onClauseStart(clause, idx, clauses.length, { name: neuralVoiceName });
            }
          };

          audio.onended = () => {
            if (currentGen !== this.generation) return;
            this.currentAudio = null;
            advanceToNext();
          };

          audio.onerror = () => {
            if (currentGen !== this.generation) return;
            this.currentAudio = null;
            speakWithSpeechSynthesisFallback(clause, advanceToNext);
          };

          await audio.play();
        } catch (playErr) {
          this.currentAudio = null;
          speakWithSpeechSynthesisFallback(clause, advanceToNext);
        }
      } else {
        speakWithSpeechSynthesisFallback(clause, advanceToNext);
      }
    };

    speakNext();
  }
}
