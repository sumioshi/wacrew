import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "./components/ui/EmptyState";

export const metadata: Metadata = { title: "Página não encontrada" };

/** 404 do painel em português: o endereço não existe, ou a conversa não está liberada pra você. */
export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center">
      <EmptyState
        title="Página não encontrada"
        description="O endereço não existe ou você não tem acesso a esta conversa."
        acao={
          <Link
            href="/"
            className="inline-flex h-8 items-center rounded-md border border-line-2 bg-surface px-3 text-[13px] text-fg hover:border-fg-mute hover:bg-elevated"
          >
            Voltar ao início
          </Link>
        }
      />
    </main>
  );
}
