import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { Kbd } from "../ui/Kbd";
import { Icone } from "../ui";

/** Centro da Caixa sem conversa aberta: orienta a escolher uma na fila. */
export async function CentroVazio() {
  const t = COPY[await localeFromHeaders()];
  return (
    <div className="grid flex-1 place-items-center bg-bg px-8">
      <div className="max-w-[40ch] text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-card border border-line bg-surface text-fg-faint [box-shadow:var(--shadow-card)]">
          <Icone nome="inbox" tamanho={22} />
        </span>
        <h2 className="mt-4 text-[15px] font-semibold text-fg">{t.chat.chooseConversation}</h2>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-fg-dim">
          {t.chat.chooseConversationHint}
        </p>
        <p className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[12.5px] text-fg-faint">
          <span className="inline-flex items-center gap-1.5">
            <Kbd>J</Kbd>
            <Kbd>K</Kbd>
            {t.chat.moveInQueue}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Kbd>↵</Kbd>
            {t.general.open}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Kbd>U</Kbd>
            {t.chat.nextUnread}
          </span>
        </p>
      </div>
    </div>
  );
}
