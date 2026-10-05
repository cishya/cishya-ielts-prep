/**
 * pronunciationAudio.js
 * Audio pronunciation utility supporting British (en-GB) and American (en-US) voices
 * with phonetic IPA transcriptions for IELTS vocabulary bank.
 */

export const KNOWN_IPA_MAP = {
  'left an indelible mark': '/ˌleft ən ɪnˈdel.ɪ.bəl mɑːk/',
  'epitome of humility': '/ɪˈpɪt.ə.mi əv hjuːˈmɪl.ə.ti/',
  'analytical prowess': '/ˌæn.əˈlɪt.ɪ.kəl ˈpraʊ.əs/',
  'uncanny knack for': '/ʌnˈkæn.i næk fɔː/',
  'smooth sailing': '/smuːð ˈseɪ.lɪŋ/',
  'firing on all cylinders': '/ˈfaɪə.rɪŋ ɒn ɔːl ˈsɪl.ɪn.dəz/',
  'hustle and bustle': '/ˈhʌs.əl ənd ˈbʌs.əl/',
  'tucked away': '/tʌkt əˈweɪ/',
  'breath of fresh air': '/breθ əv freʃ eə/',
  'evaporate into thin air': '/ɪˈvæp.ə.reɪt ˈɪn.tuː θɪn eə/',
  'utterly indispensable': '/ˈʌt.əl.i ˌɪn.dɪˈspen.sə.bəl/',
  'worth its weight in gold': '/wɜːθ ɪts weɪt ɪn ɡəʊld/',
  'cost a pretty penny': '/kɒst ə ˈprɪt.i ˈpen.i/',
  'slip effortlessly into': '/slɪp ˈef.ət.ləs.li ˈɪn.tuː/',
  'out of the blue': '/aʊt əv ðə bluː/',
  'throw in the towel': '/θrəʊ ɪn ðə ˈtaʊ.əl/',
  'burn the midnight oil': '/bɜːn ðə ˈmɪd.naɪt ɔɪl/',
  'half the battle won': '/hɑːf ðə ˈbæt.əl wʌn/',
  'taking a heavy toll on': '/ˈteɪ.kɪŋ ə ˈhev.i təʊl ɒn/',
  'profoundly grounding': '/prəˈfaʊnd.li ˈɡraʊn.dɪŋ/',
  'natural anchor': '/ˈnætʃ.ər.əl ˈæŋ.kə/',
  'worked wonders for': '/wɜːkt ˈwʌn.dəz fɔː/',
  'struck a different chord': '/strʌk ə ˈdɪf.ər.ənt kɔːd/',
  'nothing short of breathtaking': '/ˈnʌθ.ɪŋ ʃɔːt əv ˈbreθˌteɪ.kɪŋ/',
  'served as a wake-up call': '/sɜːvd æz ə ˈweɪk.ʌp kɔːl/',
  'teeming with biodiversity': '/ˈtiː.mɪŋ wɪð ˌbaɪ.əʊ.daɪˈvɜː.sə.ti/',
  'watershed moment': '/ˈwɔː.tə.ʃed ˈməʊ.mənt/',
  'backs were against the wall': '/bæks wɜːr əˈɡenst ðə wɔːl/',
  'turn the tide': '/tɜːn ðə taɪd/',
};

/**
 * Returns the IPA transcription for a phrase, or constructs a readable approximation.
 */
export function getPhraseIPA(phrase) {
  if (!phrase) return '';
  const key = phrase.trim().toLowerCase().replace(/['".,]/g, '');
  if (KNOWN_IPA_MAP[key]) return KNOWN_IPA_MAP[key];

  // Try matching words inside the map
  for (const [k, ipa] of Object.entries(KNOWN_IPA_MAP)) {
    if (k.includes(key) || key.includes(k)) return ipa;
  }

  // Fallback clean phonetic display
  return `/${phrase.trim().toLowerCase()}/`;
}

/**
 * Speaks a word or phrase aloud in either British (UK) or American (US) English.
 * Returns a cancel function.
 */
export function speakVocab(phrase, accent = 'uk', { onStart, onEnd } = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('SpeechSynthesis not supported');
    onEnd?.();
    return () => {};
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(phrase);
  utterance.rate = 0.86; // Clear pedagogical pace
  utterance.pitch = 1.0;

  const isUK = accent.toLowerCase().includes('uk') || accent.toLowerCase().includes('gb') || accent.toLowerCase().includes('british');
  const voices = window.speechSynthesis.getVoices() || [];

  if (isUK) {
    utterance.lang = 'en-GB';
    const ukVoice = voices.find(v => {
      const lang = (v.lang || '').toLowerCase().replace('_', '-');
      const name = (v.name || '').toLowerCase();
      return (
        lang === 'en-gb' ||
        lang.startsWith('en-gb') ||
        name.includes('united kingdom') ||
        name.includes('british') ||
        name.includes('uk') ||
        name.includes('george') ||
        name.includes('hazel') ||
        name.includes('serena') ||
        name.includes('daniel')
      );
    });
    if (ukVoice) utterance.voice = ukVoice;
  } else {
    utterance.lang = 'en-US';
    const usVoice = voices.find(v => {
      const lang = (v.lang || '').toLowerCase().replace('_', '-');
      const name = (v.name || '').toLowerCase();
      return (
        lang === 'en-us' ||
        lang.startsWith('en-us') ||
        name.includes('united states') ||
        name.includes('american') ||
        name.includes('us english') ||
        name.includes('zira') ||
        name.includes('david') ||
        name.includes('samantha')
      );
    });
    if (usVoice) utterance.voice = usVoice;
  }

  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utterance);

  return () => {
    window.speechSynthesis.cancel();
    onEnd?.();
  };
}
