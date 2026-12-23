import { COPY, type Copy } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { NextResponse } from "next/server";
import {
  corpoJson,
  ErroApi,
  jidDoSlug,
  preflight,
  respostaOk,
  rota,
  slugValido,
} from "@/lib/api-v1";
import { countGroupMessages, listGroups } from "@/lib/data";
import {
  dsSetAgente,
  dsSetAutonomo,
  dsSetEtiquetas,
  dsSetExecutor,
  dsSetMuted,
  dsSetNote,
  dsSetResolved,
  dsTriage,
} from "@/lib/data-source";
import { readLinks } from "@/lib/links";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function slugDaUrl(req: Request, t: Copy): string {
  const partes = new URL(req.url).pathname.split("/").filter(Boolean);
  const slug = decodeURIComponent(partes[partes.length - 1] ?? "");
  if (!slugValido(slug)) throw new ErroApi("invalid_request", t.api.invalidSlug);
  return slug;
}

/** Estado de triagem + vínculo GitHub do chat, na forma exposta pela API v1. */
async function triagemDoChat(slug: string) {
  const [triagem, links] = await Promise.all([dsTriage(), readLinks()]);
  return {
    github: links[slug]?.github ?? null,
    triage: {
      mode: triagem.autonomo?.[slug] === true ? "autonomous" : "confirm",
      muted: triagem.muted?.[slug] === true,
      resolvedAt: triagem.resolved?.[slug] ?? null,
      note: triagem.notes?.[slug] ?? null,
      tags: triagem.etiquetas?.[slug] ?? [],
    },
    agent: {
      mode: triagem.agente?.[slug] ?? "off",
      executor: triagem.executor?.[slug] ?? "claude",
    },
  };
}

/** Detalhe do chat: identidade, contagem e o estado de triagem atual. */
export const GET = rota("read", async ({ req }) => {
  const t = COPY[await localeFromHeaders()];
  const slug = slugDaUrl(req, t);
  const grupo = (await listGroups()).find((g) => g.slug === slug);
  if (!grupo) throw new ErroApi("not_found", t.api.chatNotFound.replace("{slug}", slug));
  return respostaOk({
    slug: grupo.slug,
    name: grupo.name,
    jid: await jidDoSlug(slug),
    messageCount: await countGroupMessages(slug),
    lastTimestamp: grupo.lastTimestamp,
    ...(await triagemDoChat(slug)),
  });
});

interface CorpoTriagem {
  mode?: "confirm" | "autonomous";
  muted?: boolean;
  resolvedAt?: string;
  note?: string;
  tags?: string[];
  agent?: { mode?: "off" | "issue" | "pr"; executor?: "claude" | "copilot" };
}

/**
 * Atualiza a triagem do chat. Campos ausentes ficam como estão — é PATCH,
 * não substituição.
 */
export const PATCH = rota("write", async ({ req }) => {
  const t = COPY[await localeFromHeaders()];
  const slug = slugDaUrl(req, t);
  const corpo = await corpoJson<CorpoTriagem>(req);

  if (corpo.mode !== undefined) {
    if (corpo.mode !== "confirm" && corpo.mode !== "autonomous") {
      throw new ErroApi("invalid_request", t.api.modeConfirmAutonomous);
    }
    await dsSetAutonomo(slug, corpo.mode === "autonomous");
  }
  if (corpo.muted !== undefined) await dsSetMuted(slug, corpo.muted === true);
  if (corpo.resolvedAt !== undefined) await dsSetResolved(slug, corpo.resolvedAt);
  if (corpo.note !== undefined) await dsSetNote(slug, corpo.note);
  if (corpo.tags !== undefined) {
    if (!Array.isArray(corpo.tags)) throw new ErroApi("invalid_request", t.api.tagsMustBeList);
    await dsSetEtiquetas(slug, corpo.tags.map(String));
  }
  if (corpo.agent !== undefined) {
    const { mode, executor } = corpo.agent ?? {};
    if (mode !== undefined) {
      if (mode !== "off" && mode !== "issue" && mode !== "pr") {
        throw new ErroApi("invalid_request", t.api.agentModeInvalid);
      }
      await dsSetAgente(slug, mode);
    }
    if (executor !== undefined) {
      if (executor !== "claude" && executor !== "copilot") {
        throw new ErroApi("invalid_request", t.api.agentExecutorInvalid);
      }
      await dsSetExecutor(slug, executor);
    }
  }

  return respostaOk({ slug, ...(await triagemDoChat(slug)) });
});

export const OPTIONS = (req: Request): NextResponse => preflight(req);
