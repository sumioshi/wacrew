import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { NextResponse } from "next/server";
import { CONTROL_URL } from "@/lib/paths";

export const runtime = "nodejs";

interface Body {
  jid?: string;
  msgId?: string;
  text?: string;
}

export async function POST(req: Request) {
  const t = COPY[await localeFromHeaders()];
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: t.api.invalidJson }, { status: 400 });
  }

  const text = body.text?.trim();
  if (!body.jid || !body.msgId || !text) {
    return NextResponse.json({ error: t.api.jidMsgIdTextRequired }, { status: 400 });
  }

  try {
    const res = await fetch(`${CONTROL_URL}/edit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jid: body.jid, msgId: body.msgId, text }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      return NextResponse.json({ error: data.error ?? t.api.editFailed }, { status: res.status || 502 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: t.api.collectorOffline }, { status: 502 });
  }
}
