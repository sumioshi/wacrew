import { headers } from 'next/headers';
import { DEFAULT_LOCALE, localeFromAcceptLanguage, localeFromEnv, type Locale } from './i18n';

export async function localeFromHeaders(): Promise<Locale> {
  const env = localeFromEnv(process.env.WAC_LOCALE);
  if (env) return env;
  try {
    return localeFromAcceptLanguage((await headers()).get('accept-language') ?? undefined);
  } catch {
    return DEFAULT_LOCALE;
  }
}
