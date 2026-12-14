import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import NotFound, { metadata } from '../app/not-found';
import ErroPainel from '../app/(painel)/error';

// O botão só tem onClick no cliente; sem DOM, troca useEffect por no-op para chamar o componente direto.
vi.mock('react', async (orig) => ({ ...(await orig<typeof import('react')>()), useEffect: () => {} }));

describe('página 404 do painel', () => {
  it('é em português, com título e link de volta ao início', () => {
    const html = renderToStaticMarkup(createElement(NotFound));
    expect(html).toContain('Página não encontrada');
    expect(html).toContain('você não tem acesso a esta conversa');
    expect(html).toContain('Voltar ao início');
    expect(html).toContain('href="/"');
    expect(metadata.title).toBe('Página não encontrada');
  });
});

describe('página de erro do painel', () => {
  it('mostra o aviso em português com o botão "Tentar de novo"', () => {
    const html = renderToStaticMarkup(
      createElement(ErroPainel, { error: new Error('boom'), reset: () => {} }),
    );
    expect(html).toContain('Algo deu errado nesta página');
    expect(html).toContain('Tentar de novo');
  });

  it('o botão chama reset()', () => {
    const reset = vi.fn();
    const arvore = ErroPainel({ error: new Error('boom'), reset }) as ReactElement<{
      children: ReactElement<{ acao: ReactElement<{ onClick: () => void }> }>;
    }>;
    arvore.props.children.props.acao.props.onClick();
    expect(reset).toHaveBeenCalledTimes(1);
  });
});
