"use client";

import { useT } from "@/lib/i18n/context";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { mensagemDe, pedirJson, useCarregar } from "@/app/components/pedirJson";
import { Avatar, Aviso, CampoBusca, Card, EmptyState, Icone, Segmentado, Toggle } from "@/app/components/ui";
import { casaBusca } from "@/lib/busca";
import { Carregando, FalhaAoCarregar } from "./partes";
import { ANCORA_CARD, type AoResumir } from "./secoes";

interface Contato {
  id: string;
  name: string;
  role: "team" | "client";
}

/** Acima disso a lista pede busca: conta grande tem milhares de contatos. */
const LIMITE = 200;

/** Quem é da equipe nos grupos: separa a resposta de vocês do que o cliente disse nos resumos. */
export function TimeCard({ aoResumir }: { aoResumir: AoResumir }) {
  const t = useT();
  const { dados, erro, recarregar, definir } = useCarregar<Contato[]>("/api/team");
  const [busca, setBusca] = useState("");
  const [vista, setVista] = useState<"todos" | "time">("todos");
  const [erroAcao, setErroAcao] = useState<string | null>(null);

  const noTime = dados?.filter((c) => c.role === "team").length ?? 0;
  useEffect(() => {
    if (dados) aoResumir("time", { texto: String(noTime) });
  }, [aoResumir, dados, noTime]);

  const filtrados = useMemo(() => {
    return (dados ?? []).filter((c) => (vista === "todos" || c.role === "team") && casaBusca(c.name, busca));
  }, [dados, busca, vista]);
  const mostrados = filtrados.slice(0, LIMITE);

  async function alternar(c: Contato, team: boolean) {
    setErroAcao(null);
    const antes = dados;
    definir((lista) => lista?.map((x) => (x.id === c.id ? { ...x, role: team ? "team" : "client" } : x)) ?? null);
    try {
      definir(await pedirJson<Contato[]>("/api/team", { corpo: { id: c.id, team } }));
    } catch (e) {
      definir(antes);
      setErroAcao(mensagemDe(e));
    }
  }

  return (
    <Card
      id="time"
      largura="inteiro"
      className={ANCORA_CARD}
      titulo={t.config.secaoTime}
      icone={<Icone nome="user" />}
      acoes={
        dados && dados.length > 0 ? (
          <Segmentado
            rotulo={t.config.teamShow}
            valor={vista}
            aoMudar={setVista}
            opcoes={[
              { valor: "todos", rotulo: t.config.teamAll, num: dados.length },
              { valor: "time", rotulo: t.config.teamInTeam, num: noTime },
            ]}
          />
        ) : undefined
      }
      rodape={
        <>
          <span>{t.config.teamFooter}</span>
          <Link href="/equipe" className="focus-ring ml-auto rounded-tag font-medium text-accent hover:underline">
            {t.config.teamOpenTeam}
          </Link>
        </>
      }
    >
      {erro ? (
        <FalhaAoCarregar erro={erro} aoTentar={() => void recarregar()} />
      ) : !dados ? (
        <Carregando linhas={4} rotulo={t.config.teamLoading} />
      ) : dados.length === 0 ? (
        <EmptyState title={t.config.teamEmptyTitle} description={t.config.teamEmptyDesc} />
      ) : (
        <>
          <p className="max-w-[72ch] text-[13.5px] leading-relaxed text-fg-dim">
            {t.config.teamDesc}
          </p>
          {erroAcao && (
            <Aviso tom="erro" aoFechar={() => setErroAcao(null)} className="mt-3">
              {t.config.teamSaveFailed.replace("{error}", erroAcao)}
            </Aviso>
          )}
          <CampoBusca valor={busca} aoMudar={setBusca} placeholder={t.config.teamSearchPlaceholder} rotulo={t.config.teamSearchAria} className="mt-4 w-full max-w-[320px]" />
          {mostrados.length === 0 ? (
            <p className="py-6 text-center text-[13px] text-fg-faint">
              {vista === "time" && !busca ? t.config.teamNoneMarked : t.config.teamNoMatch}
            </p>
          ) : (
            <ul className="mt-3 -mr-2 max-h-[360px] overflow-y-auto border-t border-line pr-2">
              {mostrados.map((c) => (
                <li key={c.id} className="flex items-center gap-3 border-b border-line py-2 last:border-b-0">
                  <Avatar nome={c.name} tipo="dm" tamanho="sm" />
                  <span className="min-w-0 flex-1 truncate text-[13.5px] text-fg">{c.name}</span>
                  <Toggle checked={c.role === "team"} onChange={(v) => void alternar(c, v)} aria-label={t.config.teamIsMemberAria.replace("{name}", c.name)} />
                </li>
              ))}
            </ul>
          )}
          {filtrados.length > LIMITE && (
            <p className="mt-2 text-[12.5px] text-fg-faint">
              {t.config.teamShowing.replace("{n}", String(LIMITE)).replace("{total}", filtrados.length.toLocaleString("pt-BR"))}
            </p>
          )}
        </>
      )}
    </Card>
  );
}
