"use client";

import { useT } from "@/lib/i18n/context";

import type { Ref } from "react";
import { Button, Card, Field, Icone, Input, Segmentado, Select, Textarea } from "@/app/components/ui";
import { type ChatOpcao, type FormLink, type LinkTipo, ROTULO_TIPO } from "./tipos";

const TIPOS: LinkTipo[] = ["projeto", "grupo", "dm"];

/** Formulário de link (novo ou edição). Escolher a conversa sugere o tipo e, se vazio, o cliente. */
export function LinkForm({
  form,
  chats,
  editando,
  salvando,
  erro,
  aoMudar,
  aoSalvar,
  aoLimpar,
  primeiroCampo,
}: {
  form: FormLink;
  chats: ChatOpcao[];
  editando: boolean;
  salvando: boolean;
  erro: string | null;
  aoMudar: (f: FormLink) => void;
  aoSalvar: () => void;
  aoLimpar: () => void;
  primeiroCampo: Ref<HTMLSelectElement>;
}) {
  const t = useT();
  const pronto = Boolean(form.slug && form.repoPath.trim());

  function escolherConversa(slug: string) {
    const chat = chats.find((c) => c.slug === slug);
    aoMudar({ ...form, slug, tipo: chat ? chat.tipo : form.tipo, cliente: form.cliente || (chat?.name ?? "") });
  }

  return (
    <form
      className="col-span-4 min-w-0 max-[1020px]:col-span-full min-[1021px]:sticky min-[1021px]:top-8"
      onSubmit={(e) => {
        e.preventDefault();
        aoSalvar();
      }}
      aria-labelledby="form-link-titulo"
    >
      <Card
        id="form-link"
        titulo={editando ? t.links.edit : t.links.new}
        icone={<Icone nome="link" />}
        rodape={
          <>
            {(form.slug || form.repoPath || form.github || form.cliente || form.notas) && (
              <Button variant="ghost" size="sm" className="-ml-2.5" onClick={aoLimpar}>
                {editando ? t.links.cancel : t.links.clear}
              </Button>
            )}
            <Button type="submit" size="sm" className="ml-auto" variant={pronto ? "primary" : "subtle"} disabled={!pronto} loading={salvando}>
              {t.links.save}
            </Button>
          </>
        }
      >
        <p className="text-[12.5px] leading-relaxed text-fg-faint">
          {t.links.formIntroStart}{" "}
          <code className="font-mono text-[12px] text-fg-dim">.claude/whatsapp.json</code> {t.links.formIntroMiddle}{" "}
          <code className="font-mono text-[12px] text-fg-dim">CLAUDE.md</code>{t.links.formIntroEnd}
        </p>
        <div className="mt-4 flex flex-col gap-4">
          <Field label={t.links.chatLabel} htmlFor="link-conversa">
            <Select id="link-conversa" ref={primeiroCampo} value={form.slug} onChange={(e) => escolherConversa(e.target.value)}>
              <option value="">{t.links.chooseChat}</option>
              {chats.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                  {c.tipo === "dm" ? " · DM" : ""} ({c.messageCount})
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t.links.repoPathLabel} htmlFor="link-repo" hint={t.links.repoPathHint}>
            <Input
              id="link-repo"
              value={form.repoPath}
              onChange={(e) => aoMudar({ ...form, repoPath: e.target.value })}
              placeholder={t.links.repoPathPlaceholder}
              spellCheck={false}
              className="font-mono"
            />
          </Field>
          <Field label={t.links.githubLabel} htmlFor="link-github" hint={t.links.githubHint}>
            <Input
              id="link-github"
              value={form.github}
              onChange={(e) => aoMudar({ ...form, github: e.target.value })}
              placeholder="org/repo"
              spellCheck={false}
              className="font-mono"
            />
          </Field>
          <Field label={t.links.clientLabel} htmlFor="link-cliente">
            <Input id="link-cliente" value={form.cliente} onChange={(e) => aoMudar({ ...form, cliente: e.target.value })} placeholder={t.links.clientPlaceholder} />
          </Field>
          <div>
            <span className="mb-1.5 block text-[12.5px] font-medium text-fg-dim">{t.links.typeLabel}</span>
            <Segmentado
              rotulo={t.links.typeAria}
              valor={form.tipo}
              aoMudar={(tipo) => aoMudar({ ...form, tipo })}
              opcoes={TIPOS.map((tipo) => ({ valor: tipo, rotulo: (t.links as Record<string, string>)[ROTULO_TIPO[tipo]] }))}
            />
          </div>
          <Field label={t.links.notesLabel} htmlFor="link-notas" error={erro ?? undefined}>
            <Textarea id="link-notas" value={form.notas} onChange={(e) => aoMudar({ ...form, notas: e.target.value })} rows={3} placeholder={t.links.notesPlaceholder} />
          </Field>
        </div>
      </Card>
    </form>
  );
}
