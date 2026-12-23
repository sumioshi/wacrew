import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { NextResponse } from "next/server";
import { ehCaminhoDeMidia } from "@/lib/caminho-midia";
import { extractDocumentText } from "@/lib/documents";

export const runtime = "nodejs";

interface Body {
  mediaPath?: string;
}

export async function POST(req: Request) {
  const t = COPY[await localeFromHeaders()];
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: t.api.invalidJson }, { status: 400 });
  }

  if (!body.mediaPath) {
    return NextResponse.json({ error: t.api.mediaPathRequired }, { status: 400 });
  }
  if (!ehCaminhoDeMidia(body.mediaPath)) {
    return NextResponse.json({ error: t.api.notFound }, { status: 404 });
  }

  try {
    const doc = await extractDocumentText(body.mediaPath);
    return NextResponse.json(doc);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : t.api.documentReadFailed },
      { status: 500 },
    );
  }
}
