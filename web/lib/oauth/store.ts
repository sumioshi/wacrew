import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { writeJsonAtomic } from "../json-store";
import { DATA_DIR } from "../paths";
import { type EstadoOAuth, estadoVazio, podar } from "./core";

const ARQUIVO = join(DATA_DIR, ".oauth.json");

let fila: Promise<unknown> = Promise.resolve();

async function ler(): Promise<EstadoOAuth> {
  try {
    const bruto = JSON.parse(await readFile(ARQUIVO, "utf8")) as Partial<EstadoOAuth>;
    return { ...estadoVazio(), ...bruto };
  } catch {
    return estadoVazio();
  }
}

/**
 * Lê, aplica `fn` e grava de volta, uma operação por vez dentro do processo.
 * O arquivo guarda só hashes de código e token, com permissão 0600.
 */
export function comEstado<T>(fn: (e: EstadoOAuth, agora: number) => T, gravar = true): Promise<T> {
  const passo = fila.then(async () => {
    const e = await ler();
    const agora = Date.now();
    podar(e, agora);
    const r = fn(e, agora);
    if (gravar) await writeJsonAtomic(ARQUIVO, e, { mode: 0o600 });
    return r;
  });
  fila = passo.catch(() => {});
  return passo;
}

/** URL pública do painel, de onde o claude.ai enxerga (atrás do proxy da Railway). */
export function origemPublica(req: Request): string {
  const fixa = process.env.WAC_PUBLIC_URL?.replace(/\/+$/, "");
  if (fixa) return fixa;
  const h = req.headers;
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? new URL(req.url).host;
  const proto =
    h.get("x-forwarded-proto")?.split(",")[0]?.trim() ??
    (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}
