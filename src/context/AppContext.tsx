import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { EN } from '../i18n/en';
import { GU } from '../i18n/gu';
import { HI } from '../i18n/hi';
import type { Language, ThemeMode, TranslationDict } from '../i18n/types';

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  lang: Language;
  setLang: (lang: Language) => void;
  t: TranslationDict;
}

const DICTS: Record<Language, TranslationDict> = { en: EN, gu: GU, hi: HI };
const HTML_LANG: Record<Language, string> = { en: 'en-IN', gu: 'gu-IN', hi: 'hi-IN' };

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'dark';
    const saved = localStorage.getItem('shristi-theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [lang, setLangState] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'en';
    const saved = localStorage.getItem('shristi-lang');
    return saved === 'gu' || saved === 'hi' ? saved : 'en';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('shristi-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', HTML_LANG[lang]);
    localStorage.setItem('shristi-lang', lang);
  }, [lang]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const setLang = (next: Language) => setLangState(next);

  return (
    <AppContext.Provider value={{ theme, toggleTheme, lang, setLang, t: DICTS[lang] }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
