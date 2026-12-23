"use client";

import { COPY } from "@/lib/i18n";
import { useLocale, useT } from "@/lib/i18n/context";

import { useEffect, useState } from "react";
import { pedirJson, useCarregar } from "@/app/components/pedirJson";
import { haQuanto } from "@/app/components/tempo";
import { BotaoConfirmar, Card, Icone } from "@/app/components/ui";
import { Carregando, FalhaAoCarregar } from "./partes";
import { ANCORA_CARD, type AoResumir } from "./secoes";

interface Conexao {
  id: string;
  app: string;
  escopo: "leitura" | "envio";
  criadaEm: string;
  usadaEm: string | null;
}

/** Apps de IA conectados pelo MCP remoto (ex.: conector do claude.ai), com o link para conectar outro. */
export function AppsConectadosCard({ aoResumir }: { aoResumir: AoResumir }) {
  const t = useT();
  const locale = useLocale();
  const { dados, erro, recarregar } = useCarregar<{ url: string; conexoes: Conexao[] }>("/api/oauth/conexoes");
  const [copiado, setCopiado] = useState(false);
  const total = dados?.conexoes.length ?? 0;

  useEffect(() => {
    if (dados) aoResumir("apps", { texto: total ? String(total) : t.config.none, ...(total ? { tom: "accent" as const } : {}) });
  }, [aoResumir, dados, total]);

  async function copiar(url: string) {
    await navigator.clipboard.writeText(url).catch(() => {});
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1500);
  }

  return (
    <Card id="apps" largura="inteiro" className={ANCORA_CARD} titulo={t.config.appsTitle} icone={<Icone nome="link" />}>
      {erro ? (
        <FalhaAoCarregar erro={erro} aoTentar={() => void recarregar()} />
      ) : !dados ? (
        <Carregando linhas={2} />
      ) : (
        <div className="space-y-4">
          <div className="text-[13.5px] leading-relaxed text-fg-dim">
            <p className="max-w-[62ch]">
              {t.config.appsIntro}
            </p>
            <div className="mt-2.5 flex max-w-[560px] items-center gap-2 rounded-lg border border-line bg-surface-2 py-1.5 pl-3 pr-1.5">
              <code className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-fg">{dados.url}</code>
              <button
                type="button"
                onClick={() => void copiar(dados.url)}
                className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-[12px] font-medium text-fg-dim hover:bg-elevated hover:text-fg"
              >
                <Icone nome={copiado ? "check" : "copy"} className="h-3.5 w-3.5" />
                {copiado ? t.config.copied : t.config.copy}
              </button>
            </div>
          </div>
          {total === 0 ? (
            <p className="text-[13px] text-fg-faint">{t.config.appsEmpty}</p>
          ) : (
            <ul className="divide-y divide-line rounded-lg border border-line">
              {dados.conexoes.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3.5 py-2.5">
                  <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-fg">{c.app}</span>
                  <span className="text-[12.5px] text-fg-faint">
                    {c.escopo === "envio" ? t.config.appsReadWrite : t.config.appsReadOnly} ·{" "}
                    {c.usadaEm ? t.config.appsUsed.replace("{n}", haQuanto(c.usadaEm, COPY[locale].formatters)) : t.config.appsConnectedAgo.replace("{n}", haQuanto(c.criadaEm, COPY[locale].formatters))}
                  </span>
                  <BotaoConfirmar
                    size="sm"
                    variante="danger"
                    pergunta={t.config.appsDisconnectAsk.replace("{name}", c.app)}
                    confirmar={t.config.appsDisconnect}
                    aoConfirmar={async () => {
                      await pedirJson(`/api/oauth/conexoes?id=${encodeURIComponent(c.id)}`, { metodo: "DELETE" });
                      await recarregar();
                    }}
                  >
                    {t.config.appsDisconnect}
                  </BotaoConfirmar>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Card>
  );
}
