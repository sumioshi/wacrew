import { describe, expect, it } from 'vitest';
import { COPY, DEFAULT_LOCALE, localeFromAcceptLanguage, localeFromEnv } from './i18n';

describe('localeFromEnv', () => {
  it('accepts ISO tags and short aliases from issue #3', () => {
    expect(localeFromEnv('en-US')).toBe('en-US');
    expect(localeFromEnv('en')).toBe('en-US');
    expect(localeFromEnv(' EN ')).toBe('en-US');
    expect(localeFromEnv('pt')).toBe('pt-BR');
    expect(localeFromEnv('pt-BR')).toBe('pt-BR');
  });

  it('ignores empty or invalid values', () => {
    expect(localeFromEnv(undefined)).toBeNull();
    expect(localeFromEnv('')).toBeNull();
    expect(localeFromEnv('fr')).toBeNull();
  });
});

describe('localeFromAcceptLanguage', () => {
  it('picks English when the preferred language is English', () => {
    expect(localeFromAcceptLanguage('en-US,en;q=0.9,pt-BR;q=0.8')).toBe('en-US');
  });

  it('defaults to pt-BR otherwise', () => {
    expect(localeFromAcceptLanguage(undefined)).toBe(DEFAULT_LOCALE);
    expect(localeFromAcceptLanguage('pt-BR,pt;q=0.9')).toBe('pt-BR');
    expect(localeFromAcceptLanguage('fr-FR,en;q=0.8')).toBe('pt-BR');
  });
});

describe('COPY', () => {
  it('has the same keys in every locale', () => {
    expect(Object.keys(COPY['en-US']).sort()).toEqual(Object.keys(COPY['pt-BR']).sort());
  });
});
