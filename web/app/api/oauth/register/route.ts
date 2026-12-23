import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { registrarCliente } from "@/lib/oauth/core";
import { erroOAuth, jsonCors, preflight } from "@/lib/oauth/http";
import { comEstado } from "@/lib/oauth/store";

export const dynamic = "force-dynamic";

/** Registro dinâmico de cliente (RFC 7591). Registrar não dá acesso: só o dono autoriza. */
export async function POST(req: Request) {
  const t = COPY[await localeFromHeaders()];
  let pedido: Record<string, unknown>;
  try {
    pedido = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonCors({ error: "invalid_client_metadata", error_description: t.api.invalidJsonPeriod }, 400);
  }
  try {
    const { client_id, cliente } = await comEstado((e, agora) => registrarCliente(e, pedido, agora));
    return jsonCors(
      {
        client_id,
        client_id_issued_at: Math.floor(cliente.criadoEm / 1000),
        client_name: cliente.nome,
        redirect_uris: cliente.redirectUris,
        grant_types: ["authorization_code", "refresh_token"],
        response_types: ["code"],
        token_endpoint_auth_method: "none",
      },
      201,
    );
  } catch (err) {
    return erroOAuth(err);
  }
}

export const OPTIONS = preflight;
