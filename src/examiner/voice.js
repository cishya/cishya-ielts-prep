// Browser speech is a preview fallback with authentic voice selection & natural breath pauses.

/**
 * Intelligently finds the best matching text-to-speech voice for the given persona.
 * For Dr. Evelyn Reed: prioritizes mature, authoritative British female academic voices
 * (Microsoft Sonia, Microsoft Libby, Microsoft Hazel, Microsoft Susan, Google UK English Female, etc.)
 * with grounded pitch (~0.91) and measured rate (~0.90).
 */
export function findExaminerVoice(voices = [], personaId = 'evelyn') {
  if (!voices || voices.length === 0) return null;

  if (personaId === 'evelyn') {
    const preferredBritishFemale = [
      'sonia', // Microsoft Sonia Online (Natural) - British
      'libby', // Microsoft Libby Online (Natural) - British
      'hazel', // Microsoft Hazel - British English
      'susan', // Microsoft Susan - British English
      'mia',   // Microsoft Mia Online (Natural) - British
      'google uk english female',
      'serena', // Apple Serena - British
      'fiona',  // Apple Fiona - British
      'victoria',
      'kate',
      'alice',
      'catherine',
    ];

    const maleTokens = ['george', 'ryan', 'oliver', 'guy', 'david', 'mark', 'james', 'peter', 'male'];

    // 1. Direct match on preferred British academic female voices
    for (const pref of preferredBritishFemale) {
      const v = voices.find((cand) => {
        const name = (cand.name || '').toLowerCase();
        const lang = (cand.lang || '').toLowerCase();
        const isBritish = lang.includes('en-gb') || lang.includes('en_gb') || lang.includes('en-uk');
        return isBritish && name.includes(pref);
      });
      if (v) return v;
    }

    // 2. Any en-GB voice that does not match male keywords
    const anyBritishFemale = voices.find((cand) => {
      const name = (cand.name || '').toLowerCase();
      const lang = (cand.lang || '').toLowerCase();
      const isBritish = lang.includes('en-gb') || lang.includes('en_gb') || lang.includes('en-uk');
      return isBritish && !maleTokens.some((m) => name.includes(m));
    });
    if (anyBritishFemale) return anyBritishFemale;

    // 3. Any en-GB voice
    const anyBritish = voices.find((cand) => {
      const lang = (cand.lang || '').toLowerCase();
      return lang.includes('en-gb') || lang.includes('en_gb') || lang.includes('en-uk');
    });
    if (anyBritish) return anyBritish;

    // 4. US / International female voices
    const generalFemale = ['jenny', 'aria', 'samantha', 'zira', 'female'];
    for (const pref of generalFemale) {
      const v = voices.find((cand) => {
        const name = (cand.name || '').toLowerCase();
        const lang = (cand.lang || '').toLowerCase();
        return lang.startsWith('en') && name.includes(pref);
      });
      if (v) return v;
    }

    // 5. Any English voice that does not match male keywords
    const anyFemale = voices.find((cand) => {
      const name = (cand.name || '').toLowerCase();
      const lang = (cand.lang || '').toLowerCase();
      return lang.startsWith('en') && !maleTokens.some((m) => name.includes(m));
    });
    if (anyFemale) return anyFemale;
  }

  // Fallback for Marcus, Alistair, Chloe or default
  return (
    voices.find((v) => (v.lang || '').toLowerCase().startsWith('en-gb')) ||
    voices.find((v) => (v.lang || '').toLowerCase().startsWith('en-us')) ||
    voices.find((v) => (v.lang || '').toLowerCase().startsWith('en')) ||
    voices[0] ||
    null
  );
}

/**
 * Splits exam questions and prompts into natural conversational thought units
 * (clauses ending in period, question mark, semicolon, colon, or exclamation) so the
 * examiner can speak with authentic, human-like breath pauses.
 */
export function splitSpeechClauses(text) {
  if (!text) return [];
  const cleaned = text.trim();
  // Protect common titles & abbreviations from being split
  const protectedText = cleaned
    .replace(/\b(Dr|Mr|Mrs|Ms|Prof|Sr|Jr)\./gi, '$1__DOT__')
    .replace(/\b(e\.g\.|i\.e\.)/gi, (m) => m.replace(/\./g, '__DOT__'));

  const rawParts = protectedText.match(/[^.!?;\n]+[.!?;\n]*/g);
  if (!rawParts || rawParts.length === 0) {
    return [cleaned];
  }
  return rawParts.map((p) => p.replace(/__DOT__/g, '.').trim()).filter(Boolean);
}

export class PreviewVoice {
  constructor() {
    this.generation = 0;
    this.pending = null;
    this.safetyTimer = null;
    this.pauseTimer = null;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = () => {};
    }
  }

  voices() {
    if (typeof window === 'undefined' || !window.speechSynthesis) return [];
    const all = window.speechSynthesis.getVoices() || [];
    const english = all.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
    return english.length > 0 ? english : all;
  }

  cancel() {
    this.generation++;
    if (this.safetyTimer) {
      clearTimeout(this.safetyTimer);
      this.safetyTimer = null;
    }
    if (this.pauseTimer) {
      clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (this.pending) {
      this.pending(false);
      this.pending = null;
    }
  }

  speak(text, { personaId = 'evelyn', voiceURI, rate = 0.90, pitch = 0.91, onClauseStart = null } = {}) {
    this.cancel();
    const generation = this.generation;

    if (typeof window === 'undefined' || !window.speechSynthesis) {
      return Promise.resolve(false);
    }

    const clauses = splitSpeechClauses(text);
    if (clauses.length === 0) {
      return Promise.resolve(true);
    }

    return new Promise((resolve) => {
      const finish = (result) => {
        if (generation === this.generation) {
          if (this.safetyTimer) {
            clearTimeout(this.safetyTimer);
            this.safetyTimer = null;
          }
          if (this.pauseTimer) {
            clearTimeout(this.pauseTimer);
            this.pauseTimer = null;
          }
          this.pending = null;
          resolve(result);
        }
      };

      this.pending = finish;

      const available = this.voices();
      let chosenVoice = null;
      if (voiceURI) {
        chosenVoice = available.find((v) => v.voiceURI === voiceURI);
      }
      if (!chosenVoice) {
        chosenVoice = findExaminerVoice(available, personaId);
      }

      let currentClauseIdx = 0;

      const speakNextClause = () => {
        if (generation !== this.generation) return;
        if (currentClauseIdx >= clauses.length) {
          finish(true);
          return;
        }

        const clauseText = clauses[currentClauseIdx];
        const utterance = new SpeechSynthesisUtterance(clauseText);
        utterance.rate = Math.max(0.7, Math.min(1.4, rate));
        utterance.pitch = Math.max(0.8, Math.min(1.3, pitch));

        if (chosenVoice) {
          utterance.voice = chosenVoice;
          utterance.lang = chosenVoice.lang || 'en-GB';
        } else {
          utterance.lang = 'en-GB';
        }

        utterance.onstart = () => {
          if (onClauseStart) onClauseStart(clauseText, currentClauseIdx, clauses.length);
        };

        utterance.onend = () => {
          if (this.safetyTimer) {
            clearTimeout(this.safetyTimer);
            this.safetyTimer = null;
          }
          if (generation !== this.generation) return;
          currentClauseIdx++;
          if (currentClauseIdx < clauses.length) {
            // Natural conversational breath pause (280ms - 340ms) between clauses
            const pauseMs = clauseText.endsWith('?') ? 360 : 300;
            this.pauseTimer = setTimeout(speakNextClause, pauseMs);
          } else {
            finish(true);
          }
        };

        utterance.onerror = (e) => {
          if (this.safetyTimer) {
            clearTimeout(this.safetyTimer);
            this.safetyTimer = null;
          }
          console.warn('[PreviewVoice] Speech synthesis warning:', e);
          if (generation !== this.generation) return;
          currentClauseIdx++;
          if (currentClauseIdx < clauses.length) {
            speakNextClause();
          } else {
            finish(false);
          }
        };

        // Safety timeout per clause
        const words = clauseText.split(/\s+/).length;
        const clauseTimeout = Math.max(3500, words * 600);
        this.safetyTimer = setTimeout(() => {
          if (generation === this.generation) {
            currentClauseIdx++;
            speakNextClause();
          }
        }, clauseTimeout);

        try {
          window.speechSynthesis.speak(utterance);
        } catch (err) {
          console.warn('[PreviewVoice] Speak call failed:', err);
          finish(false);
        }
      };

      speakNextClause();
    });
  }
}
