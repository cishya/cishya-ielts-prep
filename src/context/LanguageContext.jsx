import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  DICTIONARIES, 
  translate, 
  formatDate as formatI18nDate, 
  formatNumber as formatI18nNumber 
} from '../utils/i18n.js';

export { translate };
export const LanguageContext = createContext(null);

export function LanguageProvider({ children, initialLanguage, onSyncCloudLanguage }) {
  const [language, setLanguageState] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('cishya_language');
        if (saved === 'uz' || saved === 'en') return saved;
      } catch (e) {
        // storage disabled
      }
    }
    return initialLanguage === 'uz' ? 'uz' : 'en';
  });

  const setLanguage = useCallback((newLang) => {
    const valid = newLang === 'uz' ? 'uz' : 'en';
    setLanguageState(valid);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('cishya_language', valid);
        localStorage.setItem('cishya_language_updated_at', String(Date.now()));
      } catch (e) {
        console.warn('Could not write language to localStorage:', e);
      }
    }
    if (onSyncCloudLanguage) {
      onSyncCloudLanguage(valid);
    }
  }, [onSyncCloudLanguage]);

  // Sync if remote preference arrives from authenticated profile
  const syncRemoteLanguage = useCallback((remoteLang) => {
    if (remoteLang !== 'uz' && remoteLang !== 'en') return;
    try {
      const localUpdatedAt = parseInt(localStorage.getItem('cishya_language_updated_at') || '0', 10);
      const now = Date.now();
      // If user explicitly changed it in the last 15 seconds, avoid stale cloud reads overriding
      if (now - localUpdatedAt < 15000) {
        return;
      }
      setLanguageState(remoteLang);
      localStorage.setItem('cishya_language', remoteLang);
    } catch (e) {
      setLanguageState(remoteLang);
    }
  }, []);

  const t = useCallback((key, params = {}) => {
    return translate(key, language, params);
  }, [language]);

  const formatDate = useCallback((dateInput, options = {}) => {
    if (!dateInput) return '';
    try {
      const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
      if (isNaN(d.getTime())) return String(dateInput);
      const locale = language === 'uz' ? 'uz-UZ' : 'en-US';
      return new Intl.DateTimeFormat(locale, options).format(d);
    } catch {
      return String(dateInput);
    }
  }, [language]);

  const formatNumber = useCallback((numberInput, options = {}) => {
    try {
      const locale = language === 'uz' ? 'uz-UZ' : 'en-US';
      return new Intl.NumberFormat(locale, options).format(numberInput);
    } catch {
      return String(numberInput);
    }
  }, [language]);

  const value = {
    language,
    setLanguage,
    syncRemoteLanguage,
    t,
    formatDate,
    formatNumber,
    isUzbek: language === 'uz',
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (!context) {
    // Fallback when used outside LanguageProvider
    return {
      language: 'en',
      setLanguage: () => {},
      syncRemoteLanguage: () => {},
      t: (key, params) => translate(key, 'en', params),
      formatDate: (d, opt) => new Intl.DateTimeFormat('en-US', opt).format(new Date(d)),
      formatNumber: (n, opt) => new Intl.NumberFormat('en-US', opt).format(n),
      isUzbek: false,
    };
  }
  return context;
}

export const useLanguage = useTranslation;
