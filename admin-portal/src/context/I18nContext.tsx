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

function applyDocumentDirection(locale: Locale = "en") {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dir = "ltr";
  root.lang = "en";
  root.classList.remove("rtl");
  root.classList.add("ltr");
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const locale: Locale = "en";

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, "en");
    }
    applyDocumentDirection("en");
  }, []);

  const setLocale = useCallback((_newLocale: Locale) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, "en");
    }
    applyDocumentDirection("en");
  }, []);

  const toggleLocale = useCallback(() => {
    // English is the sole language of the website
    applyDocumentDirection("en");
  }, []);

  const isRtl = false;
  const dir: Direction = "ltr";

  const typography = useMemo(() => getTypographyClasses("en"), []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(key, "en", vars),
    []
  );

  const hasKey = useCallback((key: string) => hasTranslationKey(key), []);

  const value = useMemo<I18nContextType>(
    () => ({
      locale: "en",
      setLocale,
      toggleLocale,
      t,
      hasKey,
      isRtl: false,
      dir: "ltr",
      typography,
    }),
    [setLocale, toggleLocale, t, hasKey, typography]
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
