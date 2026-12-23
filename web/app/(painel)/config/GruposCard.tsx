"use client";

import { useT } from "@/lib/i18n/context";

import { type CSSProperties, useEffect, useMemo, useState } from "react";
import { mensagemDe, pedirJson, useCarregar } from "@/app/components/pedirJson";
import { Avatar, Aviso, BotaoConfirmar, Button, CampoBusca, Card, EmptyState, Icone, Toggle } from "@/app/components/ui";
import { corDoMatiz, matizDaEtiqueta } from "@/lib/aparencia";
import { casaBusca } from "@/lib/busca";
import type { GroupWithTags } from "@/lib/config";
import { Chip } from "./Chip";
import { Carregando, FalhaAoCarregar } from "./partes";
import { ANCORA_CARD, type AoResumir } from "./secoes";

/** Grupos que o coletor captura: busca, filtro por tag, ligar/desligar um a um ou os visíveis de uma vez, e tags. */
export function GruposCard({ aoResumir }: { aoResumir: AoResumir }) {
  const t = useT();
  const { dados: grupos, erro, recarregar, definir } = useCarregar<GroupWithTags[]>("/api/groups");
  const [busca, setBusca] = useState("");
  const [tagsAtivas, setTagsAtivas] = useState<string[]>([]);
  const [soMonitorados, setSoMonitorados] = useState(false);
  const [erroAcao, setErroAcao] = useState<string | null>(null);

  const monitorados = grupos?.filter((g) => g.watch).length ?? 0;
  useEffect(() => {
    if (grupos) aoResumir("grupos", { texto: `${monitorados}/${grupos.length}` });
  }, [aoResumir, grupos, monitorados]);

  const todasTags = useMemo(() => [...new Set((grupos ?? []).flatMap((g) => g.tags))].sort(), [grupos]);

  const filtrados = useMemo(() => {
    return (grupos ?? []).filter((g) => {
      if (soMonitorados && !g.watch) return false;
      if (tagsAtivas.length && !tagsAtivas.some((t) => g.tags.includes(t))) return false;
      return casaBusca([g.name, ...g.tags], busca);
    });
  }, [grupos, busca, tagsAtivas, soMonitorados]);

  async function enviar(corpo: object) {
    setErroAcao(null);
    try {
      definir(await pedirJson<GroupWithTags[]>("/api/groups", { corpo }));
    } catch (e) {
      setErroAcao(mensagemDe(e));
      void recarregar();
    }
  }

  function monitorar(g: GroupWithTags, watch: boolean) {
    // Otimista: a chave muda na hora; a resposta do servidor (ou a recarga, se falhar) confirma.
    definir((lista) => lista?.map((x) => (x.id === g.id ? { ...x, watch } : x)) ?? null);
    void enviar({ id: g.id, watch });
  }

  function limparFiltros() {
    setBusca("");
    setTagsAtivas([]);
    setSoMonitorados(false);
  }

  const total = grupos?.length ?? 0;
  const n = filtrados.length;
  const todos = n === total;
  const filtrando = Boolean(busca.trim() || tagsAtivas.length || soMonitorados);

  return (
    <Card
      id="grupos"
      largura="inteiro"
      className={ANCORA_CARD}
      titulo={t.config.groupsTitle}
      icone={<Icone nome="users" />}
      meta={
        grupos && grupos.length > 0 ? (
          <span>
            <span className="font-mono tabular-nums">{monitorados}</span> {t.config.groupsMonitoredOf} <span className="font-mono tabular-nums">{total}</span> {t.config.groupsMonitoredSuffix}
          </span>
        ) : undefined
      }
      rodape={grupos && grupos.length > 0 ? <span>{t.config.groupsFooter}</span> : undefined}
    >
      {erro ? (
        <FalhaAoCarregar erro={erro} aoTentar={() => void recarregar()} />
      ) : !grupos ? (
        <Carregando linhas={4} rotulo={t.config.groupsLoading} />
      ) : grupos.length === 0 ? (
        <EmptyState
          title={t.config.groupsEmptyTitle}
          description={t.config.groupsEmptyDesc}
        />
      ) : (
        <>
          {erroAcao && (
            <Aviso tom="erro" aoFechar={() => setErroAcao(null)} className="mb-3">
              {t.config.groupsSaveFailed.replace("{error}", erroAcao)}
            </Aviso>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <CampoBusca valor={busca} aoMudar={setBusca} placeholder={t.config.groupsSearchPlaceholder} rotulo={t.config.groupsSearchAria} className="w-full max-w-[320px]" />
            <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] text-fg-dim">
              <Toggle size="sm" checked={soMonitorados} onChange={setSoMonitorados} aria-label={t.config.groupsOnlyMonitoredAria} />
              {t.config.groupsOnlyMonitored}
            </label>
            {filtrando && (
              <span className="text-[12.5px] text-fg-faint">
                <span className="font-mono tabular-nums">{n}</span> {t.config.groupsInFilter}
              </span>
            )}
            {n > 0 && (
              <div className="ml-auto flex flex-wrap items-center gap-2">
                <Button size="sm" variant="subtle" onClick={() => void enviar({ ids: filtrados.map((g) => g.id), watch: true })}>
                  {todos ? t.config.groupsMonitorAll : t.config.groupsMonitorN.replace("{n}", String(n))}
                </Button>
                <BotaoConfirmar
                  variante="ghost"
                  pergunta={(n === 1 ? t.config.groupsStopAskOne : t.config.groupsStopAskMany).replace("{n}", String(n))}
                  confirmar={t.config.groupsStop}
                  aoConfirmar={() => enviar({ ids: filtrados.map((g) => g.id), watch: false })}
                >
                  {todos ? t.config.groupsStopAll : t.config.groupsStopN.replace("{n}", String(n))}
                </BotaoConfirmar>
              </div>
            )}
          </div>

          {todasTags.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {todasTags.map((t) => {
                const ligada = tagsAtivas.includes(t);
                return (
                  <Chip
                    key={t}
                    matiz={t}
                    active={ligada}
                    onClick={() => setTagsAtivas((prev) => (ligada ? prev.filter((x) => x !== t) : [...prev, t]))}
                  >
                    #{t}
                  </Chip>
                );
              })}
            </div>
          )}

          {n === 0 ? (
            <EmptyState
              title={t.config.groupsNoMatchTitle}
              description={t.config.groupsNoMatchDesc}
              acao={
                <Button size="sm" variant="subtle" onClick={limparFiltros}>
                  {t.config.groupsClearFilters}
                </Button>
              }
            />
          ) : (
            <ul className="mt-4 -mr-2 max-h-[480px] overflow-y-auto border-t border-line pr-2">
              {filtrados.map((g) => (
                <GrupoLinha
                  key={g.id}
                  grupo={g}
                  aoMonitorar={(w) => monitorar(g, w)}
                  aoMudarTags={(tags) => void enviar({ id: g.id, tags })}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </Card>
  );
}

function GrupoLinha({
  grupo,
  aoMonitorar,
  aoMudarTags,
}: {
  grupo: GroupWithTags;
  aoMonitorar: (watch: boolean) => void;
  aoMudarTags: (tags: string[]) => void;
}) {
  const t = useT();
  return (
    <li className="flex min-h-12 items-center gap-3 border-b border-line py-2 last:border-b-0">
      <Avatar nome={grupo.name} tipo="grupo" tamanho="sm" />
      {/* Nome e tags na mesma linha; as tags descem quando o nome não deixa espaço. */}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
        <span className="min-w-0 max-w-full truncate text-[13.5px] font-medium text-fg">{grupo.name}</span>
        {grupo.tags.map((t) => (
          <TagRemovivel key={t} nome={t} aoRemover={() => aoMudarTags(grupo.tags.filter((x) => x !== t))} />
        ))}
        <AdicionarTag
          grupo={grupo.name}
          aoAdicionar={(t) => {
            if (!grupo.tags.includes(t)) aoMudarTags([...grupo.tags, t]);
          }}
        />
      </div>
      <Toggle checked={grupo.watch} onChange={aoMonitorar} aria-label={t.config.groupsMonitorOneAria.replace("{name}", grupo.name)} />
    </li>
  );
}

function TagRemovivel({ nome, aoRemover }: { nome: string; aoRemover: () => void }) {
  const t = useT();
  return (
    <span
      className="etiqueta etiqueta-sm"
      style={{ "--hue": corDoMatiz(matizDaEtiqueta(nome)), paddingRight: 3 } as CSSProperties}
    >
      #{nome}
      <button
        type="button"
        onClick={aoRemover}
        aria-label={t.config.groupsRemoveTagAria.replace("{name}", nome)}
        className="focus-ring -ml-1 grid h-4 w-4 place-items-center rounded-full text-fg-faint transition-colors hover:bg-elevated hover:text-danger"
      >
        <Icone nome="x" tamanho={10} />
      </button>
    </span>
  );
}

/** "+ tag" que vira campo: Enter ou sair do campo adiciona, Esc desiste. */
function AdicionarTag({ grupo, aoAdicionar }: { grupo: string; aoAdicionar: (tag: string) => void }) {
  const [aberto, setAberto] = useState(false);
  const [texto, setTexto] = useState("");
  const t = useT();

  function concluir(adicionar: boolean) {
    const t = texto.trim().toLowerCase();
    setTexto("");
    setAberto(false);
    if (adicionar && t) aoAdicionar(t);
  }

  if (!aberto) {
    return (
      <button
        type="button"
        onClick={() => setAberto(true)}
        aria-label={t.config.groupsAddTagAria.replace("{name}", grupo)}
        className="focus-ring inline-flex h-5 items-center gap-0.5 rounded-full px-1.5 text-[11.5px] font-medium text-fg-faint transition-colors hover:bg-elevated hover:text-fg"
      >
        <Icone nome="plus" tamanho={11} />
        {t.config.groupsAddTag}
      </button>
    );
  }
  return (
    <input
      // biome-ignore lint/a11y/noAutofocus: o campo só aparece depois do clique em "+ tag"
      autoFocus
      value={texto}
      onChange={(e) => setTexto(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          concluir(true);
        } else if (e.key === "Escape") {
          e.preventDefault();
          concluir(false);
        }
      }}
      onBlur={() => concluir(true)}
      placeholder={t.config.groupsNewTagPlaceholder}
      aria-label={t.config.groupsNewTagAria.replace("{name}", grupo)}
      className="focus-ring h-5 w-28 rounded-full border border-line-2 bg-surface px-2 text-[11.5px] text-fg placeholder:text-fg-faint"
    />
  );
}
