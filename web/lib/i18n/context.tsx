'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { COPY, DEFAULT_LOCALE, type Copy, type Locale } from '../i18n';

const I18nContext = createContext<{ locale: Locale; t: Copy }>({
  locale: DEFAULT_LOCALE,
  t: COPY[DEFAULT_LOCALE],
});

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <I18nContext.Provider value={{ locale, t: COPY[locale] }}>{children}</I18nContext.Provider>;
}

export function useT(): Copy {
  return useContext(I18nContext).t;
}

export function useLocale(): Locale {
  return useContext(I18nContext).locale;
}
