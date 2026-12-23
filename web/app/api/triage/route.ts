import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { NextResponse } from "next/server";
import { readTriage, setAlert, setAutonomo, setCopilot, setLastSeen, setMuted, setNote, setResolved, setTypos, setEtiquetas, setAgente, setExecutor, setLatenciaMaxima, setSinalIgnorado } from "@/lib/triage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await readTriage());
}

interface TriagePost {
  action?: "resolved" | "muted" | "note" | "lastSeen" | "copilot" | "alertar" | "autonomo" | "typos" | "etiquetas" | "agente" | "executor" | "latenciaMaxima" | "ignorarSinal";
  slug?: string;
  value?: string | boolean | number | null;
}

export async function POST(req: Request) {
  const t = COPY[await localeFromHeaders()];
  let body: TriagePost;
  try {
    body = (await req.json()) as TriagePost;
  } catch {
    return NextResponse.json({ error: t.api.invalidJson }, { status: 400 });
  }

  const { action, slug, value } = body;
  if (typeof slug !== "string" || !slug) {
    return NextResponse.json({ error: t.api.invalidSlug }, { status: 400 });
  }

  switch (action) {
    case "resolved":
      if (typeof value !== "string") {
        return NextResponse.json({ error: t.api.valueMustBeString }, { status: 400 });
      }
      await setResolved(slug, value);
      break;
    case "muted":
      if (typeof value !== "boolean") {
        return NextResponse.json({ error: t.api.valueMustBeBoolean }, { status: 400 });
      }
      await setMuted(slug, value);
      break;
    case "copilot":
      if (typeof value !== "boolean") {
        return NextResponse.json({ error: t.api.valueMustBeBoolean }, { status: 400 });
      }
      await setCopilot(slug, value);
      break;
    case "alertar":
      if (typeof value !== "boolean") {
        return NextResponse.json({ error: t.api.valueMustBeBoolean }, { status: 400 });
      }
      await setAlert(slug, value);
      break;
    case "note":
      if (typeof value !== "string") {
        return NextResponse.json({ error: t.api.valueMustBeString }, { status: 400 });
      }
      await setNote(slug, value);
      break;
    case "lastSeen":
      if (typeof value !== "string") {
        return NextResponse.json({ error: t.api.valueMustBeString }, { status: 400 });
      }
      await setLastSeen(slug, value);
      break;
    case "autonomo":
      if (typeof value !== "boolean") {
        return NextResponse.json({ error: t.api.valueMustBeBoolean }, { status: 400 });
      }
      await setAutonomo(slug, value);
      break;
    case "latenciaMaxima":
      if (value !== null && (typeof value !== "number" || !(value > 0))) {
        return NextResponse.json({ error: t.api.valueMustBePositiveOrNull }, { status: 400 });
      }
      await setLatenciaMaxima(slug, value);
      break;
    case "typos":
      if (typeof value !== "boolean") {
        return NextResponse.json({ error: t.api.valueMustBeBoolean }, { status: 400 });
      }
      await setTypos(slug, value === true);
      break;
    case "etiquetas":
      if (!Array.isArray(value) || !value.every((v) => typeof v === "string")) {
        return NextResponse.json({ error: t.api.valueMustBeStringArray }, { status: 400 });
      }
      await setEtiquetas(slug, value);
      break;
    case "agente":
      if (value !== "off" && value !== "issue" && value !== "pr") {
        return NextResponse.json({ error: t.api.valueAgentMode }, { status: 400 });
      }
      await setAgente(slug, value);
      break;
    case "executor":
      if (value !== "claude" && value !== "copilot") {
        return NextResponse.json({ error: t.api.valueExecutor }, { status: 400 });
      }
      await setExecutor(slug, value);
      break;
    case "ignorarSinal":
      if (typeof value !== "boolean") {
        return NextResponse.json({ error: t.api.valueMustBeBoolean }, { status: 400 });
      }
      await setSinalIgnorado(slug, value);
      break;
    default:
      return NextResponse.json({ error: t.api.actionInvalid }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
