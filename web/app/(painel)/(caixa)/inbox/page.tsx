import type { Metadata } from "next";
import { CentroVazio } from "@/app/components/caixa/CentroVazio";
import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: COPY[await localeFromHeaders()].nav.inbox };
}

/** Caixa sem conversa aberta: a fila (no layout) e o centro orientando a escolher uma. */
export default function InboxPage() {
  return <CentroVazio />;
}
