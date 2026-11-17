"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from "react";
import {
  DICTIONARY,
  LOCALE_STORAGE_KEY,
  getDirection,
  getTypographyClasses,
  hasTranslationKey,
  isRtlLocale,
  translate,
  type Direction,
  type Locale,
  type LocaleTypographyClasses,
  type Translations,
} from "@/i18n";

export { DICTIONARY };
export type { Locale, Translations, Direction, LocaleTypographyClasses };

interface I18nContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  hasKey: (key: string) => boolean;
  isRtl: boolean;
  dir: Direction;
  typography: LocaleTypographyClasses;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

function applyDocumentDirection(locale: Locale) {
  if (typeof document === "undefined") return;
  const direction = getDirection(locale);
  const root = document.documentElement;
  root.dir = direction;
  root.lang = locale;
  root.classList.toggle("rtl", direction === "rtl");
  root.classList.toggle("ltr", direction === "ltr");
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    let initial: Locale = "en";
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY) as Locale | null;
      if (saved === "en" || saved === "ar") {
        initial = saved;
      }
    }
    setLocaleState(initial);
    applyDocumentDirection(initial);
  }, []);

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
    }
    applyDocumentDirection(newLocale);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "en" ? "ar" : "en");
  }, [locale, setLocale]);

  const isRtl = isRtlLocale(locale);
  const dir = getDirection(locale);

  const typography = useMemo(() => getTypographyClasses(locale), [locale]);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(key, locale, vars),
    [locale]
  );

  const hasKey = useCallback((key: string) => hasTranslationKey(key), []);

  const value = useMemo<I18nContextType>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      t,
      hasKey,
      isRtl,
      dir,
      typography,
    }),
    [locale, setLocale, toggleLocale, t, hasKey, isRtl, dir, typography]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}
