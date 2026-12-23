import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { NextResponse } from "next/server";
import { readSettings, writeSettings } from "@/lib/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await readSettings());
}

export async function POST(req: Request) {
  const t = COPY[await localeFromHeaders()];
  let body: { model?: string; language?: string };
  try {
    body = (await req.json()) as { model?: string; language?: string };
  } catch {
    return NextResponse.json({ error: t.api.invalidJson }, { status: 400 });
  }
  const saved = await writeSettings({ model: body.model, language: body.language });
  return NextResponse.json(saved);
}
