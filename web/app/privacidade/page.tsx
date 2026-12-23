import type { Metadata } from "next";
import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: COPY[await localeFromHeaders()].privacy.pageTitle };
}

/**
 * Política pública da integração com o Google Agenda. Fica fora do login porque
 * a tela de consentimento do Google exige um link aberto para ela.
 */
export default async function PrivacidadePage() {
  const t = COPY[await localeFromHeaders()];
  return (
    <main className="mx-auto max-w-2xl space-y-4 px-6 py-12 text-sm leading-relaxed text-fg-dim">
      <h1 className="text-xl font-medium text-fg">{t.privacy.pageTitle}</h1>
      <p>
        {t.privacy.intro}
      </p>
      <h2 className="pt-2 font-medium text-fg">{t.privacy.accessHeading}</h2>
      <p>
        {t.privacy.accessBody}
      </p>
      <h2 className="pt-2 font-medium text-fg">{t.privacy.usageHeading}</h2>
      <p>
        {t.privacy.usageBody}
      </p>
      <h2 className="pt-2 font-medium text-fg">{t.privacy.sharingHeading}</h2>
      <p>
        {t.privacy.sharingBody}
      </p>
      <h2 className="pt-2 font-medium text-fg">{t.privacy.revokeHeading}</h2>
      <p>
        {t.privacy.revokeBody}
      </p>
    </main>
  );
}
