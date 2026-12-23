import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { NextResponse } from "next/server";
import { atendenteDoPedido, exigirChat, irmaosLiberados, respostaDeErro } from "@/lib/equipe/acesso";
import { janelaDaConversa } from "@/lib/equipe/conversa";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMITE_PADRAO = 150;
const LIMITE_MAX = 500;

export async function GET(req: Request) {
  const t = COPY[await localeFromHeaders()];
  try {
    const a = await atendenteDoPedido();
    const url = new URL(req.url);
    const slug = url.searchParams.get("slug") ?? "";
    exigirChat(a, slug);
    const before = url.searchParams.get("before") ?? undefined;
    if (before && !/^[\w=+/-]{1,128}$/.test(before)) {
      return NextResponse.json({ error: t.api.invalidBefore }, { status: 400 });
    }
    const pedido = Number(url.searchParams.get("limit"));
    const limit = Number.isFinite(pedido) && pedido > 0 ? Math.min(pedido, LIMITE_MAX) : LIMITE_PADRAO;
    // DM partida em telefone × LID: os irmãos liberados entram fundidos na mesma janela.
    return NextResponse.json(await janelaDaConversa(await irmaosLiberados(a, slug), { limit, before }));
  } catch (e) {
    return respostaDeErro(e);
  }
}
