import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { NextResponse } from "next/server";
import { revogar } from "@/lib/oauth/core";
import { ehDono } from "@/lib/oauth/dono";
import { comEstado, origemPublica } from "@/lib/oauth/store";

export const dynamic = "force-dynamic";

/** Apps conectados ao MCP remoto (concessões OAuth) e a URL para conectar um novo. */
export async function GET(req: Request) {
  const t = COPY[await localeFromHeaders()];
  if (!(await ehDono())) return NextResponse.json({ error: t.api.noAccess }, { status: 403 });
  const conexoes = await comEstado(
    (e) =>
      Object.entries(e.concessoes)
        .map(([id, c]) => ({
          id,
          app: e.clientes[c.clientId]?.nome ?? t.api.appRemoved,
          escopo: c.escopo,
          criadaEm: new Date(c.criadaEm).toISOString(),
          usadaEm: c.usadaEm ? new Date(c.usadaEm).toISOString() : null,
        }))
        .sort((a, b) => b.criadaEm.localeCompare(a.criadaEm)),
    false,
  );
  return NextResponse.json({ url: `${origemPublica(req)}/mcp`, conexoes });
}

/** Desconecta um app: a concessão e todos os tokens dela deixam de valer na hora. */
export async function DELETE(req: Request) {
  const t = COPY[await localeFromHeaders()];
  if (!(await ehDono())) return NextResponse.json({ error: t.api.noAccess }, { status: 403 });
  const id = new URL(req.url).searchParams.get("id") ?? "";
  const ok = await comEstado((e) => revogar(e, id));
  return ok
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ error: t.api.connectionNotFound }, { status: 404 });
}
