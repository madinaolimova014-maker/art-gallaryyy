import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { TRANSLATIONS, type LanguageCode } from '../lib/i18n.ts';

export type ThemeMode = 'light' | 'dark';

interface PreferencesContextValue {
  theme: ThemeMode;
  language: LanguageCode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, fallback?: string) => string;
}

const THEME_KEY = 'art_museum_theme';
const LANG_KEY = 'art_museum_lang';

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function readStoredTheme(): ThemeMode {
  try {
    const val = window.localStorage.getItem(THEME_KEY);
    if (val === 'dark' || val === 'light') return val;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

function readStoredLang(): LanguageCode {
  try {
    const val = window.localStorage.getItem(LANG_KEY);
    if (val === 'en' || val === 'uz' || val === 'ru' || val === 'es' || val === 'de' || val === 'fr') {
      return val;
    }
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(readStoredTheme);
  const [language, setLanguageState] = useState<LanguageCode>(readStoredLang);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(LANG_KEY, language);
    } catch {
      // ignore storage errors
    }
  }, [language]);

  const setTheme = useCallback((mode: ThemeMode) => setThemeState(mode), []);
  const toggleTheme = useCallback(
    () => setThemeState((prev) => (prev === 'light' ? 'dark' : 'light')),
    []
  );
  const setLanguage = useCallback((lang: LanguageCode) => setLanguageState(lang), []);

  const t = useCallback(
    (key: string, fallback?: string) => {
      return TRANSLATIONS[language]?.[key] ?? TRANSLATIONS.en[key] ?? fallback ?? key;
    },
    [language]
  );

  return (
    <PreferencesContext.Provider
      value={{ theme, language, toggleTheme, setTheme, setLanguage, t }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences must be used inside PreferencesProvider');
  return ctx;
}
