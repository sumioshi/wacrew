"use client";

import { useEffect, useState } from "react";
import { CabecalhoPagina, Card } from "@/app/components/ui";
import { useT } from "@/lib/i18n/context";
import { IcCalendario } from "./icones";

/** Antes da conexão: os passos de configuração (sem credencial) ou o botão de conectar. */
export function ConectarGoogle({ configurado, aviso }: { configurado: boolean; aviso: string | null }) {
  const t = useT();
  const [origem, setOrigem] = useState("");
  useEffect(() => setOrigem(window.location.origin), []);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <CabecalhoPagina
        variante="barra"
        titulo={t.agenda.calendar}
        subtitulo={configurado ? t.agenda.googleDisconnected : t.agenda.googleNotConfigured}
      />
      <div className="grid flex-1 place-items-center overflow-y-auto bg-bg p-8 max-[860px]:p-4">
        <Card
          titulo={configurado ? t.agenda.connectCalendar : t.agenda.setupCalendar}
          icone={<IcCalendario />}
          className="w-full max-w-[480px]"
        >
          {aviso && (
            <p role="alert" className="mb-3 rounded-control bg-danger-bg px-3 py-2 text-[13px] text-danger">
              {aviso}
            </p>
          )}
          {configurado ? (
            <>
              <p className="mb-4 text-[14px] leading-relaxed text-fg-dim">
                {t.agenda.connectIntro}
              </p>
              <a
                href="/api/google/conectar"
                className="inline-flex h-8 items-center gap-1.5 rounded-control border border-ink bg-ink px-3 text-[13px] font-medium text-on-ink transition-colors hover:bg-ink/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-[860px]:h-10"
              >
                {t.agenda.connectGoogle}
              </a>
            </>
          ) : (
            <>
              <p className="mb-3 text-[14px] leading-relaxed text-fg-dim">
                {t.agenda.setupIntro}
              </p>
              <ol className="list-decimal space-y-2 pl-5 text-[13.5px] leading-relaxed text-fg-dim marker:font-mono marker:text-fg-faint">
                <li>
                  {t.agenda.step1} <b className="font-medium text-fg">Google Calendar API</b>.
                </li>
                <li>
                  {t.agenda.step2} {" "}
                  <b className="font-medium text-fg">{t.agenda.inProduction}</b>{t.agenda.testingExpires}
                </li>
                <li>
                  {t.agenda.step3} <b className="font-medium text-fg">{t.agenda.oauthClientId}</b> {t.agenda.step3Tail} {" "}
                  <code className="break-all rounded-[4px] bg-surface-2 px-1 font-mono text-[12.5px] text-fg">
                    {origem}/api/google/callback
                  </code>
                </li>
                <li>
                  {t.agenda.step4} {" "}
                  <code className="rounded-[4px] bg-surface-2 px-1 font-mono text-[12.5px] text-fg">GOOGLE_CLIENT_ID</code> {t.agenda.and}{" "}
                  <code className="rounded-[4px] bg-surface-2 px-1 font-mono text-[12.5px] text-fg">GOOGLE_CLIENT_SECRET</code> {t.agenda.publishAgain}
                </li>
              </ol>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
