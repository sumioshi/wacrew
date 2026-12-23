import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { COPY, type Locale } from './i18n';
import { enUS } from './i18n/en-US';
import { ptBR } from './i18n/pt-BR';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CANONICAL = enUS as unknown as Record<string, Record<string, string>>;
const GROUPS = new Set(Object.keys(CANONICAL));
const LOCALES: Record<Locale, Record<string, Record<string, string>>> = {
  'en-US': CANONICAL,
  'pt-BR': ptBR as unknown as Record<string, Record<string, string>>,
};

function sources(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      if (entry === 'i18n' && dir.endsWith('lib')) continue;
      out.push(...sources(path));
    } else if ((entry.endsWith('.ts') || entry.endsWith('.tsx')) && !entry.includes('.test.')) {
      out.push(path);
    }
  }
  return out;
}

/** Keys referenced as t.<group>.<key>, c.<group>.<key> or COPY[...].<group>.<key>. */
function referencedKeys(): Array<{ file: string; group: string; key: string }> {
  const hits: Array<{ file: string; group: string; key: string }> = [];
  const re = /\b(?:t|c|COPY\[[^\]]+\])\.([A-Za-z]+)\.([A-Za-z0-9_]+)\b(?!\s*\()/g;
  for (const file of sources(ROOT)) {
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(re)) {
      if (GROUPS.has(m[1])) hits.push({ file: relative(ROOT, file), group: m[1], key: m[2] });
    }
  }
  return hits;
}

describe('i18n coverage', () => {
  it('en-US is canonical: every key used in code exists in en-US (else build fails)', () => {
    const missing = referencedKeys().filter(({ group, key }) => !(key in CANONICAL[group]));
    expect(missing).toEqual([]);
  });

  it('other locales missing keys fall back to en-US with a build warning', () => {
    for (const [locale, dict] of Object.entries(LOCALES) as Array<[Locale, Record<string, Record<string, string>>]>) {
      if (locale === 'en-US') continue;
      const missing = Object.entries(CANONICAL)
        .flatMap(([group, keys]) => Object.keys(keys).filter((k) => !(k in (dict[group] ?? {}))).map((k) => `${group}.${k}`));
      const extra = Object.entries(dict)
        .flatMap(([group, keys]) => Object.keys(keys).filter((k) => !(k in (CANONICAL[group] ?? {}))).map((k) => `${group}.${k}`));
      if (missing.length || extra.length) {
        console.warn(`[i18n] ${locale}: ${missing.length} missing (en-US fallback), ${extra.length} extra (ignored)`);
      }
      const merged = COPY[locale] as unknown as Record<string, Record<string, string>>;
      for (const key of missing) {
        const [group, name] = key.split('.');
        expect(merged[group]?.[name]).toBe(CANONICAL[group]?.[name]);
      }
    }
  });
});
