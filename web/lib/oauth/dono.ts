import { cookies, headers } from "next/headers";
import { credenciaisDoDono, quemDoPedido, SESSION_COOKIE } from "../equipe/autenticar";

/**
 * Só o dono autoriza um cliente MCP. Sem credenciais configuradas (dev local)
 * o painel inteiro é aberto, e esta checagem acompanha.
 */
export async function ehDono(): Promise<boolean> {
  const cred = credenciaisDoDono();
  if (!cred) return true;
  const h = await headers();
  const c = await cookies();
  const quem = await quemDoPedido(h.get("authorization"), c.get(SESSION_COOKIE)?.value, cred);
  return quem?.papel === "dono";
}
