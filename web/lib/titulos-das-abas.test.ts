import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// O vitest deste repo não sobe o Next, então o título de cada aba (#56) é checado
// no código-fonte: o layout raiz monta "<página> · WACrew" a partir do `metadata`
// de cada página.
const ler = (arquivo: string) =>
  readFileSync(fileURLToPath(new URL(`../app/${arquivo}`, import.meta.url)), "utf8");

function tituloDe(arquivo: string): string | null {
  return ler(arquivo).match(/export const metadata: Metadata = \{ title: (["'])(.+?)\1 \};/)?.[2] ?? null;
}

const PAINEL: Record<string, string> = {
  "(painel)/page.tsx": "Hoje",
  "(painel)/(caixa)/inbox/page.tsx": "Caixa",
  "(painel)/clientes/page.tsx": "Clientes",
  "(painel)/escritorio/page.tsx": "Escritório",
  "(painel)/agenda/page.tsx": "Agenda",
  "(painel)/dashboard/page.tsx": "Painel",
  "(painel)/equipe/page.tsx": "Equipe",
  "(painel)/links/page.tsx": "Links de projeto",
  "(painel)/config/page.tsx": "Configurações",
  "(painel)/novo/page.tsx": "Nova conversa",
};

describe("título da aba por página (#56)", () => {
  it("layout raiz usa modelo, com WACrew como padrão", () => {
    expect(ler("layout.tsx")).toContain('title: { default: "WACrew", template: "%s · WACrew" },');
  });

  it("cada página do painel tem o próprio título, sem repetir", () => {
    const titulos = Object.keys(PAINEL).map(tituloDe);
    expect(titulos).toEqual(Object.values(PAINEL));
    expect(new Set(titulos).size).toBe(titulos.length);
  });

  it("caixa da equipe também tem título", () => {
    expect(tituloDe("atendimento/page.tsx")).toBe("Caixa");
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
    expect(ler("login/page.tsx")).toContain('title: { absolute: "Entrar no WACrew" }');
    expect(ler("oauth/authorize/page.tsx")).toContain('title: { absolute: "Conectar ao WACrew" }');
  });
});
