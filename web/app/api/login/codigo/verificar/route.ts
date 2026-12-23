import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { NextResponse } from "next/server";
import { credenciaisDoDono } from "@/lib/equipe/autenticar";
import { comCodigos, conferirCodigo } from "@/lib/equipe/codigo-email";
import { caminhoInterno } from "@/lib/equipe/destino-login";
import { ehEmailDoDono, emailValido, pedidoDoProprioSite } from "@/lib/equipe/login-externo";
import { chaveDeSessao, novaSessao } from "@/lib/equipe/sessao";
import { comCookieDeSessao, pausa } from "../../sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAUSA_FALHA_MS = 800;
/** Uma frase só para toda falha: a resposta não diz se havia código pendente. */

/** Confere o código do e-mail e, se bater, abre a sessão do dono. */
export async function POST(req: Request) {
  const t = COPY[await localeFromHeaders()];
  if (!pedidoDoProprioSite(req.headers)) return NextResponse.json({ ok: false, error: t.api.requestRefused }, { status: 403 });
  const cred = credenciaisDoDono();
  const chave = chaveDeSessao();
  if (!cred || !chave) {
    return NextResponse.json({ ok: false, error: t.api.codeLoginNotConfigured }, { status: 503 });
  }
  type Corpo = { email?: unknown; codigo?: unknown; next?: unknown } | null;
  let corpo: Corpo;
  try {
    corpo = (await req.json()) as Corpo;
  } catch {
    return NextResponse.json({ ok: false, error: t.api.invalidBody }, { status: 400 });
  }
  const email = typeof corpo?.email === "string" ? corpo.email.trim().toLowerCase() : "";
  const codigo = typeof corpo?.codigo === "string" ? corpo.codigo : "";

  // Só e-mail do dono chega ao estado dos códigos: qualquer outro texto nem é procurado
  // (e não grava nada), e quem deixou de ser dono não entra com código antigo.
  if (!emailValido(email) || !ehEmailDoDono(email)) {
    await pausa(PAUSA_FALHA_MS);
    return NextResponse.json({ ok: false, error: t.api.codeInvalid }, { status: 401 });
  }
  const conferido = await comCodigos((estado) => {
    const r = conferirCodigo(estado, email, codigo, Date.now(), chave);
    return { estado: r.estado, resultado: r };
  });
  if (!conferido.ok) {
    await pausa(PAUSA_FALHA_MS);
    return NextResponse.json({ ok: false, error: conferido.motivo === "bloqueado" ? t.api.codeBlocked : t.api.codeInvalid }, { status: 401 });
  }
  return comCookieDeSessao(
    NextResponse.json({ ok: true, destino: caminhoInterno(corpo?.next) }),
    novaSessao(cred.user, "dono", 0),
    chave,
  );
}
