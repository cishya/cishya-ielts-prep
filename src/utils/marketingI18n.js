/**
 * utils/marketingI18n.js
 * Marketing translation resolver supporting English, Uzbek, and Russian.
 */

import en from '../locales/marketing/en.js';
import uz from '../locales/marketing/uz.js';
import ru from '../locales/marketing/ru.js';

export const MARKETING_DICTIONARIES = { en, uz, ru };
export const SUPPORTED_MARKETING_LANGS = [
  { id: 'en', label: 'English', shortLabel: 'EN' },
  { id: 'uz', label: 'O‘zbekcha', shortLabel: 'UZ' },
  { id: 'ru', label: 'Русский', shortLabel: 'RU' },
];

/**
 * Resolve a nested dot path in dictionary
 */
function resolveKey(dict, path) {
  if (!dict || !path) return undefined;
  const parts = path.split('.');
  let curr = dict;
  for (const part of parts) {
    if (curr && typeof curr === 'object' && part in curr) {
      curr = curr[part];
    } else {
      return undefined;
    }
  }
  return curr;
}

/**
 * Translate helper for marketing copy
 */
export function translateMarketing(key, lang = 'en', params = {}) {
  const targetDict = MARKETING_DICTIONARIES[lang] || MARKETING_DICTIONARIES.en;
  let val = resolveKey(targetDict, key);
  
  if (val === undefined && lang !== 'en') {
    val = resolveKey(MARKETING_DICTIONARIES.en, key);
  }

  if (val === undefined) {
    return key;
  }

  if (typeof val === 'string') {
    return val.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? String(params[k]) : `{${k}}`));
  }

  return val;
}

/**
 * Get initial marketing language from localStorage or navigator
 */
export function getStoredMarketingLang(fallback = 'en') {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem('cishya_marketing_lang');
      if (saved && (saved === 'en' || saved === 'uz' || saved === 'ru')) {
        return saved;
      }
      // Check existing cishya_language if set
      const appLang = localStorage.getItem('cishya_language');
      if (appLang === 'uz' || appLang === 'en') {
        return appLang;
      }
    } catch {
      // storage disabled
    }
  }
  return fallback;
}
