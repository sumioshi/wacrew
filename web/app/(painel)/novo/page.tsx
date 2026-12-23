import type { Metadata } from "next";
import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { NovaConversa } from "./NovaConversa";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: COPY[await localeFromHeaders()].newChat.title };
}

/** `?modo=contato` abre direto em Contato (item "Contatos" do menu da conta e do ⌘K). */
export default async function NovoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  return <NovaConversa modo={sp.modo === "contato" ? "contato" : "grupo"} />;
}
