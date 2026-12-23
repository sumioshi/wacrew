import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { NextResponse } from "next/server";
import { corpoJson, ErroApi, preflight, respostaOk, rota } from "@/lib/api-v1";
import { gravarDespacho, passadaValida, validarItem } from "@/lib/despacho-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Corpo {
  passada?: string;
  itens?: unknown[];
}

const MAX_ITENS = 60;

/**
 * Recebe os itens de decisão de uma passada da triagem e grava a fila. O envio
 * pro operador e a execução dos comandos ficam com o coletor (Despacho).
 *
 * Idempotente por `passada`: um retry do workflow (ou o painel reiniciado no
 * meio) reenvia a mesma passada — gravarDespacho detecta o arquivo existente
 * e devolve ele sem sobrescrever, então `enviadoEm`/`executadoEm` já
 * marcados pelo operador não são resetados. `duplicado: true` sinaliza isso
 * pro chamador (o workflow só loga; não é erro).
 */
export const POST = rota("write", async ({ req }) => {
  const t = COPY[await localeFromHeaders()];
  const corpo = await corpoJson<Corpo>(req);
  const passada = corpo.passada?.trim() ?? "";
  if (!passadaValida(passada)) {
    throw new ErroApi("invalid_request", t.api.isoDateRequiredPassada);
  }
  if (!Array.isArray(corpo.itens)) throw new ErroApi("invalid_request", t.api.itemsMustBeList);
  if (corpo.itens.length > MAX_ITENS) {
    throw new ErroApi("invalid_request", t.api.maxItemsPerPass.replace("{n}", String(MAX_ITENS)));
  }
  let itens: ReturnType<typeof validarItem>[];
  try {
    itens = corpo.itens.map(validarItem);
  } catch (e) {
    throw new ErroApi("invalid_request", e instanceof Error ? e.message : t.api.itemInvalid);
  }
  const arquivo = await gravarDespacho(passada, itens);
  return respostaOk({
    passada,
    arquivo: `despacho/${passada}.json`,
    itens: arquivo.itens.length,
    duplicado: arquivo.jaExistia === true,
  });
});

export const OPTIONS = (req: Request): NextResponse => preflight(req);
