import en from '../locales/en.js';
import uz from '../locales/uz.js';

export const DICTIONARIES = { en, uz };
export const SUPPORTED_LANGUAGES = ['en', 'uz'];
export const DEFAULT_LANGUAGE = 'en';

/**
 * Helper to resolve nested keys like "nav.home" or "profile.saveButton"
 */
export function resolveKey(dict, path) {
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
  return typeof curr === 'string' ? curr : undefined;
}

/**
 * Interpolate {param} in string templates
 */
export function interpolate(template, params = {}) {
  if (typeof template !== 'string') return '';
  return template.replace(/\{(\w+)\}/g, (_, key) => {
    return params[key] !== undefined ? String(params[key]) : `{${key}}`;
  });
}

/**
 * Standalone translator for use across components, utilities, and test suites
 * @param {string} key - e.g. "profile.languageTitle"
 * @param {string} [lang='en'] - 'en' | 'uz'
 * @param {object} [params={}] - interpolation parameters
 */
export function translate(key, lang = 'en', params = {}) {
  const targetDict = DICTIONARIES[lang] || DICTIONARIES.en;
  let val = resolveKey(targetDict, key);
  if (val === undefined && lang !== 'en') {
    // English fallback
    val = resolveKey(DICTIONARIES.en, key);
  }
  if (val === undefined) {
    return key;
  }
  return interpolate(val, params);
}

/**
 * Format date localized without altering billing reset logic
 */
export function formatDate(dateInput, lang = 'en', options = {}) {
  if (!dateInput) return '';
  try {
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);
    const locale = lang === 'uz' ? 'uz-UZ' : 'en-US';
    return new Intl.DateTimeFormat(locale, options).format(d);
  } catch {
    return String(dateInput);
  }
}

/**
 * Format numbers localized
 */
export function formatNumber(numberInput, lang = 'en', options = {}) {
  try {
    const locale = lang === 'uz' ? 'uz-UZ' : 'en-US';
    return new Intl.NumberFormat(locale, options).format(numberInput);
  } catch {
    return String(numberInput);
  }
}
