import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { en } from './en';
import { fr } from './fr';
import { rw } from './rw';
import { sw } from './sw';
import { LanguageCode, LanguageMeta, TranslationSchema } from './types';

const LANGUAGE_STORAGE_KEY = 'imari_language_v1';

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'en', shortLabel: 'EN', nativeName: 'English', englishName: 'English' },
  { code: 'rw', shortLabel: 'RW', nativeName: 'Ikinyarwanda', englishName: 'Kinyarwanda' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', englishName: 'French' },
  { code: 'sw', shortLabel: 'SW', nativeName: 'Kiswahili', englishName: 'Swahili' },
];

const DICTIONARIES: Record<LanguageCode, TranslationSchema> = {
  en,
  rw,
  fr,
  sw,
};

function isValidLanguageCode(value: string | null | undefined): value is LanguageCode {
  return value === 'en' || value === 'rw' || value === 'fr' || value === 'sw';
}

function getInitialLanguage(): LanguageCode {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isValidLanguageCode(stored)) {
      return stored;
    }
  } catch {
    // Ignore storage read error
  }
  return 'en';
}

export function formatMsg(
  template: string,
  vars: Record<string, string | number>
): string {
  return Object.entries(vars).reduce(
    (acc, [key, val]) => acc.replaceAll(`{${key}}`, String(val)),
    template
  );
}

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  t: TranslationSchema;
  languages: LanguageMeta[];
  currentLanguageMeta: LanguageMeta;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => getInitialLanguage());

  useEffect(() => {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage write error
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = (code: LanguageCode) => {
    if (isValidLanguageCode(code)) {
      setLanguageState(code);
    }
  };

  const value = useMemo<LanguageContextValue>(() => {
    const currentLanguageMeta =
      SUPPORTED_LANGUAGES.find((item) => item.code === language) ??
      SUPPORTED_LANGUAGES[0];
    return {
      language,
      setLanguage,
      t: DICTIONARIES[language],
      languages: SUPPORTED_LANGUAGES,
      currentLanguageMeta,
    };
  }, [language]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
