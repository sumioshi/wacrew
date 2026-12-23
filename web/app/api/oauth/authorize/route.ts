import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { NextResponse } from "next/server";
import { emitirCodigo, ErroOAuth, type Escopo } from "@/lib/oauth/core";
import { ehDono } from "@/lib/oauth/dono";
import { comEstado, origemPublica } from "@/lib/oauth/store";

export const dynamic = "force-dynamic";

/**
 * Decisão da tela de autorização: permitir (com o escopo escolhido) ou negar.
 * Responde com redirect para o redirect_uri já registrado pelo cliente.
 */
export async function POST(req: Request) {
  const t = COPY[await localeFromHeaders()];
  // Formulário só deste painel: barra POST forjado de outro site.
  const origem = req.headers.get("origin");
  if (origem && origem !== origemPublica(req) && origem !== new URL(req.url).origin) {
    return new NextResponse(t.api.invalidOrigin, { status: 403 });
  }
  if (!(await ehDono())) return new NextResponse(t.api.ownerOnly, { status: 403 });

  const f = await req.formData();
  const campo = (k: string) => {
    const v = f.get(k);
    return typeof v === "string" ? v : "";
  };
  const pedido = {
    clientId: campo("client_id"),
    redirectUri: campo("redirect_uri"),
    desafio: campo("code_challenge"),
    metodo: campo("code_challenge_method"),
  };
  const estado = campo("state");
  try {
    const volta = new URL(pedido.redirectUri);
    if (campo("decisao") !== "permitir") {
      await comEstado((e) => {
        // Valida antes de devolver qualquer coisa para o redirect_uri.
        if (!e.clientes[pedido.clientId]?.redirectUris.includes(pedido.redirectUri)) {
          throw new ErroOAuth("invalid_request", t.api.redirectUriNotRegistered);
        }
      }, false);
      volta.searchParams.set("error", "access_denied");
    } else {
      const escopo: Escopo = campo("escopo") === "envio" ? "envio" : "leitura";
      const code = await comEstado((e, agora) => emitirCodigo(e, { ...pedido, escopo }, agora));
      volta.searchParams.set("code", code);
    }
    if (estado) volta.searchParams.set("state", estado);
    return NextResponse.redirect(volta, 303);
  } catch (err) {
    const msg = err instanceof ErroOAuth ? err.descricao : t.api.invalidAuthRequest;
    return new NextResponse(msg, { status: 400 });
  }
}
