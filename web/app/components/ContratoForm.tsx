"use client";

import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n/context";
import type { Contrato, EstadoContrato } from "@/lib/contratos";
import { Field, Input, Select } from "./ui";

const ESTADOS: EstadoContrato[] = ["sem", "ativo", "pausado", "encerrado"];

const VAZIO: Contrato = { estado: "sem", inicio: null, fim: null, valorMensal: null, limiteMensagens: null, nota: "" };

/** Estado comercial do chat, salvo em /api/contratos. Campos vazios viram null. */
export function ContratoForm({ slug, aoSalvar }: { slug: string; aoSalvar?: () => void }) {
  const t = useT();
  const rotulos: Record<EstadoContrato, string> = {
    sem: t.chat.contractNone,
    ativo: t.chat.contractActive,
    pausado: t.chat.contractPaused,
    encerrado: t.chat.contractEnded,
  };
  const [c, setC] = useState<Contrato | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let vivo = true;
    fetch("/api/contratos", { cache: "no-store" })
      .then((r) => r.json())
      .then((todos: Record<string, Contrato>) => {
        if (vivo) setC(todos[slug] ?? VAZIO);
      })
      .catch(() => {
        if (vivo) setC(VAZIO);
      });
    return () => {
      vivo = false;
    };
  }, [slug]);

  /**
   * Salva o patch. Os campos de texto salvam no blur, e sair do campo sem ter
   * digitado nada é o caso comum: comparar com o valor atual evita um POST
   * (e uma reescrita do arquivo) a cada passagem de foco.
   */
  async function salvar(patch: Partial<Contrato>) {
    if (!c) return;
    const mudou = (Object.keys(patch) as Array<keyof Contrato>).some((k) => patch[k] !== c[k]);
    if (!mudou) return;
    setSalvando(true);
    setErro(null);
    try {
      const res = await fetch("/api/contratos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, patch }),
      });
      const body = (await res.json()) as { contrato?: Contrato; error?: string };
      if (!res.ok || !body.contrato) throw new Error(body.error ?? t.general.saveFailed);
      setC(body.contrato);
      aoSalvar?.();
    } catch (e) {
      setErro(e instanceof Error ? e.message : t.general.error);
    } finally {
      setSalvando(false);
    }
  }

  if (!c) return <p className="mt-3 text-[12.5px] text-fg-faint">{t.chat.loadingContract}</p>;
  // Os campos seguem editáveis durante o salvamento: desabilitar tira o foco de
  // quem está digitando no campo seguinte. O aviso "salvando…" basta.
  return (
    <section className="mt-3 space-y-3 rounded-control border border-line bg-surface p-3" aria-label={t.chat.editContract}>
      <Field label={t.chat.fieldState} htmlFor={`contrato-estado-${slug}`}>
        <Select
          id={`contrato-estado-${slug}`}
          value={c.estado}
          onChange={(e) => salvar({ estado: e.target.value as EstadoContrato })}
        >
          {ESTADOS.map((e) => (
            <option key={e} value={e}>
              {rotulos[e]}
            </option>
          ))}
        </Select>
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label={t.chat.fieldStart} htmlFor={`contrato-inicio-${slug}`}>
          <Input
            id={`contrato-inicio-${slug}`}
            type="date"
              value={c.inicio ?? ""}
            onChange={(e) => salvar({ inicio: e.target.value || null })}
          />
        </Field>
        <Field label={t.chat.fieldEnd} htmlFor={`contrato-fim-${slug}`}>
          <Input
            id={`contrato-fim-${slug}`}
            type="date"
              value={c.fim ?? ""}
            onChange={(e) => salvar({ fim: e.target.value || null })}
          />
        </Field>
      </div>
      <Field label={t.chat.fieldMonthly} htmlFor={`contrato-valor-${slug}`}>
        <Input
          id={`contrato-valor-${slug}`}
          type="number"
          min={0}
          step="0.01"
          className="font-mono tabular-nums"
          defaultValue={c.valorMensal ?? ""}
          onBlur={(e) => salvar({ valorMensal: e.target.value === "" ? null : Number(e.target.value) })}
        />
      </Field>
      <Field label={t.chat.fieldLimit} htmlFor={`contrato-limite-${slug}`}>
        <Input
          id={`contrato-limite-${slug}`}
          type="number"
          min={1}
          step={1}
          className="font-mono tabular-nums"
          defaultValue={c.limiteMensagens ?? ""}
          placeholder={t.general.noLimit}
          onBlur={(e) => salvar({ limiteMensagens: e.target.value === "" ? null : Number(e.target.value) })}
        />
      </Field>
      <Field label={t.chat.fieldNote} htmlFor={`contrato-nota-${slug}`}>
        <Input
          id={`contrato-nota-${slug}`}
          type="text"
          defaultValue={c.nota}
          onBlur={(e) => salvar({ nota: e.target.value })}
          placeholder={t.chat.notePlaceholder}
        />
      </Field>
      <p className="min-h-[1lh] text-[12px]" aria-live="polite">
        {erro ? <span className="text-danger">{erro}</span> : salvando ? <span className="text-fg-faint">{t.general.saving}</span> : null}
      </p>
    </section>
  );
}
