import { NextResponse } from "next/server";
import { readStatus, type CollectorStatus } from "@/lib/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export type SaudeWhatsapp = "connected" | "qr" | "disconnected";

/** Reduz o estado do coletor ao que um monitor de uptime precisa saber. */
export function paraMonitoramento(connection: CollectorStatus["connection"]): SaudeWhatsapp {
  if (connection === "open") return "connected";
  if (connection === "qr") return "qr";
  return "disconnected";
}

/**
 * Saúde pública para monitores de uptime (UptimeRobot, Better Stack...).
 * Sem auth: quem chama não tem credencial. Só os três campos abaixo,
 * nunca conteúdo de mensagem ou dados de contato.
 */
export async function GET() {
  const { connection } = await readStatus();
  return NextResponse.json({
    ok: true,
    whatsapp: paraMonitoramento(connection),
    uptime_s: Math.floor(process.uptime()),
  });
}
