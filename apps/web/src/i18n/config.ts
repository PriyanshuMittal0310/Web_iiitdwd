export const SUPPORTED_LOCALES = ["en", "hi", "kn"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_STORAGE_KEY = "iiitdwd_locale";

export const LOCALE_LABELS: Record<
  Locale,
  { native: string; short: string; ariaLabel: string }
> = {
  en: {
    native: "English",
    short: "EN",
    ariaLabel: "Switch language to English",
  },
  hi: { native: "हिन्दी", short: "हिं", ariaLabel: "भाषा हिन्दी में बदलें" },
  kn: {
    native: "ಕನ್ನಡ",
    short: "ಕಂ",
    ariaLabel: "ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಿ",
  },
};

export function isSupportedLocale(value: string | null): value is Locale {
  return value === "en" || value === "hi" || value === "kn";
}
