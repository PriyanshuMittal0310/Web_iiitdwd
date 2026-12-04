"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_LOCALE,
  isSupportedLocale,
  LOCALE_STORAGE_KEY,
  type Locale,
} from "./config";
import enMessages from "@/messages/en.json";
import hiMessages from "@/messages/hi.json";
import knMessages from "@/messages/kn.json";

type MessageTree = {
  [key: string]: string | MessageTree;
};

const MESSAGES: Record<Locale, MessageTree> = {
  en: enMessages as MessageTree,
  hi: hiMessages as MessageTree,
  kn: knMessages as MessageTree,
};

function resolveKey(tree: MessageTree, path: string): string | undefined {
  const parts = path.split(".");
  let current: string | MessageTree | undefined = tree;
  for (const part of parts) {
    if (current == null || typeof current === "string") {
      return undefined;
    }
    current = current[part];
  }
  return typeof current === "string" ? current : undefined;
}

function resolveGroupEntry(
  tree: MessageTree,
  group: string,
  entryKey: string
): string | undefined {
  let current: string | MessageTree | undefined = tree;
  for (const part of group.split(".")) {
    if (!current || typeof current === "string") return undefined;
    current = current[part];
  }
  if (!current || typeof current === "string") return undefined;
  const val = current[entryKey];
  return typeof val === "string" ? val : undefined;
}

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, fallback?: string) => string;
  tEntry: (group: string, entryKey: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

export function LanguageProvider({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isSupportedLocale(saved)) {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      } else {
        document.documentElement.lang = DEFAULT_LOCALE;
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    } catch {
      // Ignore storage access errors
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = nextLocale;
    }
  }, []);

  const t = useCallback(
    (key: string, fallback?: string): string => {
      const localized = resolveKey(MESSAGES[locale], key);
      if (localized !== undefined) return localized;
      const english = resolveKey(MESSAGES.en, key);
      if (english !== undefined) return english;
      return fallback ?? key;
    },
    [locale]
  );

  const tEntry = useCallback(
    (group: string, entryKey: string, fallback?: string): string => {
      const localized = resolveGroupEntry(MESSAGES[locale], group, entryKey);
      if (localized !== undefined) return localized;
      const english = resolveGroupEntry(MESSAGES.en, group, entryKey);
      if (english !== undefined) return english;
      return fallback ?? entryKey;
    },
    [locale]
  );

  const value = useMemo(
    () => ({ locale, setLocale, t, tEntry }),
    [locale, setLocale, t, tEntry]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}

export function useTranslations(namespace?: string) {
  const { locale, setLocale, t, tEntry } = useLanguage();

  const translate = useCallback(
    (key: string, fallback?: string) => {
      const fullKey = namespace ? `${namespace}.${key}` : key;
      return t(fullKey, fallback);
    },
    [namespace, t]
  );

  return { locale, setLocale, t: translate, tEntry };
}
