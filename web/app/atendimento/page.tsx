import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CentroVazio } from "@/app/components/caixa/CentroVazio";
import { paginaDoAtendente } from "@/lib/equipe/pagina";
import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: COPY[await localeFromHeaders()].nav.inbox };
}

/** Caixa da equipe sem conversa aberta: a fila (no layout) e o centro orientando a escolher uma. */
export default async function AtendimentoInicio() {
  const p = await paginaDoAtendente();
  if (!p) notFound();
  return <CentroVazio />;
}
