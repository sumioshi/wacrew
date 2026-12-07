import { afterEach, describe, expect, it } from 'vitest';
import {
  mediaFileName,
  setGroupSlugOverrides,
  slugForGroup,
  slugify,
  timestampSlug,
} from './paths';

afterEach(() => {
  setGroupSlugOverrides(new Map());
});

describe('slugify', () => {
  it('normaliza acentos e caracteres maiúsculos', () => {
    expect(slugify('Ação Já')).toBe('acao-ja');
  });

  it('retorna sem-nome quando a entrada só tem símbolos ou é vazia', () => {
    expect(slugify('!@#$%^&*()_+-=[]{}|;:\'",.<>/?')).toBe('sem-nome');
    expect(slugify('   ')).toBe('sem-nome');
    expect(slugify('')).toBe('sem-nome');
  });

  it('limita o resultado a 80 caracteres e remove hífens nas pontas', () => {
    expect(slugify('---meu-grupo---')).toBe('meu-grupo');
    const longo = 'a'.repeat(100);
    expect(slugify(longo)).toHaveLength(80);
    expect(slugify(longo)).toBe('a'.repeat(80));
  });

  it('é idempotente para qualquer entrada', () => {
    const amostras = [
      'Ação Já',
      '---Grupo & Teste 123---',
      '!@#$%',
      'a'.repeat(120),
      `${'a'.repeat(79)}-b`,
      '',
    ];
    for (const amostra of amostras) {
      expect(slugify(slugify(amostra))).toBe(slugify(amostra));
    }
  });
});

describe('slugForGroup', () => {
  it('usa o slug configurado via setGroupSlugOverrides quando o jid existe', () => {
    setGroupSlugOverrides(new Map([['12345@g.us', 'slug-fixo']]));
    expect(slugForGroup('12345@g.us', 'Nome Diferente do Grupo')).toBe('slug-fixo');
  });

  it('faz fallback para slugify do nome quando não há override', () => {
    expect(slugForGroup('99999@g.us', 'Ação Já')).toBe('acao-ja');
  });
});

describe('timestampSlug', () => {
  it('formata a data local no padrão YYYY-MM-DD_HH-mm-ss', () => {
    const data = new Date(2026, 5, 22, 14, 30, 5);
    expect(timestampSlug(data)).toBe('2026-06-22_14-30-05');
  });

  it('preenche com zero à esquerda componentes de um dígito', () => {
    const data = new Date(2026, 0, 2, 3, 4, 5);
    expect(timestampSlug(data)).toBe('2026-01-02_03-04-05');
  });
});

describe('mediaFileName', () => {
  it('monta o nome determinístico com data, remetente, tipo, id e extensão', () => {
    const data = new Date(2026, 5, 22, 14, 30, 5);
    expect(mediaFileName(data, 'João Silva', 'image', 'ABCDEF123456', 'jpg')).toBe(
      '2026-06-22_14-30-05_joao-silva_image_ABCDEF123456.jpg',
    );
  });

  it('remove caracteres inseguros e trunca o id da mensagem em 16 caracteres', () => {
    const data = new Date(2026, 5, 22, 14, 30, 5);
    expect(mediaFileName(data, 'Maria', 'audio', 'id/com:caracteres*inseguros!12345', 'ogg')).toBe(
      '2026-06-22_14-30-05_maria_audio_idcomcaracteresi.ogg',
    );
    expect(mediaFileName(data, 'Maria', 'document', '///', 'pdf')).toBe(
      '2026-06-22_14-30-05_maria_document_noid.pdf',
    );
  });
});
