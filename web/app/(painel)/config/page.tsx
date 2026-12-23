import type { Metadata } from "next";
import { CabecalhoPagina } from "@/app/components/ui";
import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { ConfigView } from "./ConfigView";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: COPY[await localeFromHeaders()].nav.menuSettings };
}

export default async function ConfigPage() {
  const t = COPY[await localeFromHeaders()];
  return (
    <>
      <CabecalhoPagina
        variante="barra"
        titulo={t.config.title}
        subtitulo={<span className="max-[860px]:hidden">{t.config.pageSubtitle}</span>}
      />
      <ConfigView />
    </>
  );
}
