import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GroupWorkspace } from "@/app/components/GroupWorkspace";
import { conversationName, readGroupRecords } from "@/lib/data";
import { fundirMensagens } from "@/lib/dm-irmaos";
import { irmaosLiberados } from "@/lib/equipe/acesso";
import { janelaDaConversa, totalDaConversa } from "@/lib/equipe/conversa";
import { listaDaPagina, paginaDoAtendente } from "@/lib/equipe/pagina";
import { dadosDoPainel } from "@/lib/painel-cliente";

export const dynamic = "force-dynamic";

/** Título da aba: o nome do chat, o mesmo do cabeçalho da conversa. */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await paginaDoAtendente();
  // Chat fora do acesso do atendente vira 404 na página: o título não mostra o nome.
  if (!p || !p.a.chats.has(slug)) return {};
  const item = (await listaDaPagina())?.find((x) => x.slug === p.canonicoDe(slug));
  if (item) return { title: item.name };
  const messages = await janelaDaConversa(await irmaosLiberados(p.a, slug), { limit: 150 });
  return { title: conversationName(slug, messages.at(-1)?.group ?? slug, messages) };
}

/** Conversa da equipe: o painel do cliente mostra só pessoas e mídia (sem notas, contrato nem copiloto). */
export default async function AtendimentoChat({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await paginaDoAtendente();
  if (!p || !p.a.chats.has(slug)) notFound();
  const irmaos = await irmaosLiberados(p.a, slug);
  // A lista vem do mesmo cache da renderização do layout: nada de listGroups de novo.
  const [messages, total, lista, listas] = await Promise.all([
    janelaDaConversa(irmaos, { limit: 150 }),
    totalDaConversa(irmaos),
    listaDaPagina(),
    Promise.all(irmaos.map((s) => readGroupRecords(s))),
  ]);
  const fallback = conversationName(slug, messages.at(-1)?.group ?? slug, messages);
  const canonico = p.canonicoDe(slug);
  const item = lista?.find((x) => x.slug === canonico);
  const groupName = item?.name ?? fallback;
  const painel = await dadosDoPainel(
    { slug, nome: groupName, avatarPath: item?.avatarPath ?? null, registros: fundirMensagens(listas) },
    null,
  );
  return <GroupWorkspace key={slug} slug={slug} groupName={groupName} messages={messages} total={total} painel={painel} agora={Date.now()} />;
}
