import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COPY } from "./i18n";

// O vitest deste repo não sobe o Next, então o título de cada aba (#56) é checado
// no código-fonte: cada página devolve um título localizado via generateMetadata.
const ler = (arquivo: string) =>
  readFileSync(fileURLToPath(new URL(`../app/${arquivo}`, import.meta.url)), "utf8");

const PAINEL: Record<string, string> = {
  "(painel)/page.tsx": "t.today.title",
  "(painel)/(caixa)/inbox/page.tsx": "COPY[await localeFromHeaders()].nav.inbox",
  "(painel)/clientes/page.tsx": "COPY[await localeFromHeaders()].clients.title",
  "(painel)/escritorio/page.tsx": "t.office.title",
  "(painel)/agenda/page.tsx": "COPY[await localeFromHeaders()].agenda.calendar",
  "(painel)/dashboard/page.tsx": "COPY[await localeFromHeaders()].dashboard.title",
  "(painel)/equipe/page.tsx": "COPY[await localeFromHeaders()].team.title",
  "(painel)/links/page.tsx": "COPY[await localeFromHeaders()].links.title",
  "(painel)/config/page.tsx": "COPY[await localeFromHeaders()].nav.menuSettings",
  "(painel)/novo/page.tsx": "COPY[await localeFromHeaders()].newChat.title",
};

describe("título da aba por página (#56)", () => {
  it("layout raiz usa modelo, com WACrew como padrão", () => {
    expect(ler("layout.tsx")).toContain('title: { default: "WACrew", template: "%s · WACrew" },');
  });

  it("cada página do painel tem o próprio título localizado, sem repetir", () => {
    const titulos = Object.entries(PAINEL).map(([arquivo, expressao]) => {
      const fonte = ler(arquivo);
      expect(fonte).toContain("export async function generateMetadata(");
      expect(fonte).toContain(`title: ${expressao}`);
      return expressao;
    });
    expect(new Set(titulos).size).toBe(titulos.length);
  });

  it("caixa da equipe também tem título localizado", () => {
    const fonte = ler("atendimento/page.tsx");
    expect(fonte).toContain("export async function generateMetadata(");
    expect(fonte).toContain("title: COPY[await localeFromHeaders()].nav.inbox");
  });

  it("conversas usam o nome do chat no título", () => {
    for (const arquivo of ["(painel)/(caixa)/g/[slug]/page.tsx", "atendimento/g/[slug]/page.tsx"]) {
      expect(ler(arquivo)).toContain("export async function generateMetadata(");
    }
  });

  it("atendente sem acesso ao chat não vê o nome dele no título", () => {
    expect(ler("atendimento/g/[slug]/page.tsx")).toMatch(
      /generateMetadata[\s\S]*if \(!p \|\| !p\.a\.chats\.has\(slug\)\) return \{\};/,
    );
  });

  it("títulos que já dizem WACrew não ganham o sufixo de novo", () => {
    expect(ler("login/page.tsx")).toContain('title: { absolute: COPY[locale].login.loginTitle }');
    expect(COPY['pt-BR'].login.loginTitle).toBe('Entrar no WACrew');
    expect(COPY['en-US'].login.loginTitle).toBe('Sign in to WACrew');
    expect(ler("oauth/authorize/page.tsx")).toContain(
      "title: { absolute: COPY[await localeFromHeaders()].oauth.pageTitle }",
    );
  });
});
