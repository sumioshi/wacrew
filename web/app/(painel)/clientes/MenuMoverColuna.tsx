"use client";

import { useT } from "@/lib/i18n/context";
import { ItemMenu, MenuSuspenso, SecaoMenu } from "./MenuSuspenso";
import { IcColunas } from "./icones";

// Menu "Mover para..." de um cartão do quadro: move o cartão para outra
// coluna sem arrastar (teclado e celular). Reusa a mesma ação mover do
// arrastar-e-soltar.
export function MenuMoverColuna({
  colunas,
  atualId,
  onMover,
}: {
  colunas: { id: string; nome: string }[];
  atualId: string;
  onMover: (colunaId: string) => void;
}) {
  const t = useT();
  return (
    <MenuSuspenso
      rotulo={t.clients.moveCardAria}
      conteudoGatilho={
        <>
          <IcColunas className="h-3 w-3" />
          {t.clients.move}
        </>
      }
      classeGatilho="inline-flex h-6 items-center gap-1 rounded-full border border-line-strong px-2 text-[11px] font-medium text-fg-muted transition-colors hover:border-accent hover:text-fg focus-visible:outline-2 focus-visible:outline-accent"
      alinhar="direita"
      largura="w-56"
      dica={t.clients.moveHint}
    >
      {(fechar) => (
        <>
          <SecaoMenu>{t.clients.moveTo}</SecaoMenu>
          {colunas.map((coluna) => (
            <ItemMenu
              key={coluna.id}
              tipo="radio"
              marcado={coluna.id === atualId}
              aoEscolher={() => {
                if (coluna.id !== atualId) onMover(coluna.id);
                fechar();
              }}
            >
              {coluna.nome}
            </ItemMenu>
          ))}
        </>
      )}
    </MenuSuspenso>
  );
}
