import { conversasDaRequisicao } from "@/lib/caixa-dados";
import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { CommandPalette } from "../components/CommandPalette";
import { Trilho } from "../components/Trilho";

export const dynamic = "force-dynamic";

export default async function PainelLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const groups = await conversasDaRequisicao();
  const locale = await localeFromHeaders();
  const t = COPY[locale];
  const usuario = process.env.PANEL_USER?.trim() || t.general.you;
  return (
    <>
      {/* Desktop: trilho | conteúdo. Celular: conteúdo em cima, trilho vira barra embaixo. */}
      <div className="relative flex h-dvh overflow-hidden max-[860px]:flex-col-reverse">
        <Trilho groups={groups} usuario={usuario} t={t} locale={locale} />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col">{children}</main>
      </div>
      <CommandPalette groups={groups} t={t} />
    </>
  );
}
