"use client";

import { useEffect } from "react";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";

/** Erro dentro de uma página do painel: mostra o aviso e deixa tentar de novo sem recarregar tudo. */
export default function ErroPainel({
  error,
  reset,
}: Readonly<{
  error: Error & { digest?: string };
  reset: () => void;
}>) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-0 flex-1 items-center justify-center">
      <EmptyState
        title="Algo deu errado nesta página"
        description="Não foi possível carregar o conteúdo. Tente de novo."
        acao={<Button variant="subtle" onClick={() => reset()}>Tentar de novo</Button>}
      />
    </div>
  );
}
