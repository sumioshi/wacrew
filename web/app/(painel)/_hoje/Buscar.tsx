"use client";

import type { ReactNode } from "react";
import { Button } from "@/app/components/ui";
import { useT } from "@/lib/i18n/context";

/** Abre a paleta ⌘K (que vive no layout e escuta o evento `cmdk:open`). */
export function Buscar({ children, className }: { children: ReactNode; className?: string }) {
  const t = useT();
  return (
    <Button
      variant="subtle"
      aria-label={t.today.searchAria}
      onClick={() => window.dispatchEvent(new Event("cmdk:open"))}
      className={className}
    >
      {children}
    </Button>
  );
}
