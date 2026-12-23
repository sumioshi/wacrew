"use client";

import { useT } from "@/lib/i18n/context";
import { cn } from "./cn";

/** Pílula de não lidas. Em destaque (acento) quando há menção ou o chat não está silenciado. */
export function Contador({ n, destaque = false, className }: { n: number; destaque?: boolean; className?: string }) {
  const t = useT();
  if (!(n > 0)) return null;
  return (
    <span
      title={`${n} ${n === 1 ? t.chat.unreadOne : t.chat.unreadMany}`}
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-semibold tabular-nums leading-none",
        destaque ? "bg-accent text-accent-ink" : "bg-elevated text-fg-dim",
        className,
      )}
    >
      {n > 99 ? "99+" : n}
    </span>
  );
}
