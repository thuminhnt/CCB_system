import { createContext } from "react";

export type Locale = "vi" | "en";
export const LOCALES: Locale[] = ["vi", "en"];

export type I18nContextValue = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
};

/** Stable context instance — do not recreate on I18nProvider HMR. */
export const I18nContext = createContext<I18nContextValue | null>(null);
