import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { NextResponse } from "next/server";
import { listGroups } from "@/lib/data";
import {
  githubValido,
  type LinkEntry,
  type LinkTipo,
  mesclarLink,
  readLinks,
  removeLink,
  writeClientFiles,
  writeLink,
} from "@/lib/links";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Links indexados + todos os chats coletados (grupos E DMs) pro dropdown da tela.
 * Usa listGroups() — readGroupsWithTags() só traria grupos, e um link pode ser
 * pra um DM (ex: o contato do cliente).
 */
export async function GET() {
  const [links, chats] = await Promise.all([readLinks(), listGroups()]);
  const opcoes = chats.map((c) => ({
    slug: c.slug,
    name: c.name,
    messageCount: c.messageCount,
    tipo: c.slug.startsWith("dm-") ? ("dm" as const) : ("grupo" as const),
  }));
  return NextResponse.json({ links, chats: opcoes });
}

interface PostBody {
  slug?: string;
  repoPath?: string;
  cliente?: string;
  tipo?: string;
  notas?: string;
  /**
   * Indexa o link sem tocar no repo do cliente. Necessário quando o painel roda
   * em outra máquina (nuvem): o repo do operador não existe no filesystem do
   * servidor, e exigir que exista impedia até de gravar o índice, que é local
   * ao painel. Quem manda isto já escreveu `.claude/whatsapp.json` e o bloco do
   * CLAUDE.md do seu lado.
   */
  indexOnly?: boolean;
  github?: string;
}

const TIPOS: LinkTipo[] = ["grupo", "dm", "projeto"];

export async function POST(req: Request) {
  const t = COPY[await localeFromHeaders()];
  let body: PostBody;
  try {
    body = (await req.json()) as PostBody;
  } catch {
    return NextResponse.json({ error: t.api.invalidJson }, { status: 400 });
  }

  const slug = body.slug?.trim();
  const repoPath = body.repoPath?.trim();
  if (!slug) return NextResponse.json({ error: t.api.slugMissing }, { status: 400 });
  if (!repoPath) return NextResponse.json({ error: t.api.repoPathMissing }, { status: 400 });

  const novo: LinkEntry = {
    repoPath,
    cliente: body.cliente?.trim() ?? "",
    tipo: TIPOS.includes(body.tipo as LinkTipo) ? (body.tipo as LinkTipo) : "projeto",
    notas: body.notas?.trim() ?? "",
  };

  const githubInformado = body.github !== undefined;
  const github = body.github?.trim();
  if (githubInformado && github) {
    if (!githubValido(github)) {
      return NextResponse.json({ error: t.api.githubMustBeOwnerRepo }, { status: 400 });
    }
    novo.github = github;
  }

  // Corpo parcial: um POST que só troca as notas, por exemplo, não pode apagar
  // o github/brainDir já indexados — mesclarLink preserva o que não veio.
  const existente = (await readLinks())[slug];
  const entry = mesclarLink(existente, novo, githubInformado);

  try {
    // Sem indexOnly, escreve o lado do repo primeiro: se o repoPath for
    // inválido, falha ANTES de sujar o índice central.
    if (body.indexOnly !== true) await writeClientFiles(slug, entry);
    await writeLink(slug, entry);
  } catch (e) {
    const message = e instanceof Error ? e.message : t.api.linkSaveFailed;
    // O caso comum desta falha é o painel estar em outra máquina que o repo.
    // Dizer só "não existe" manda o cliente concluir que o painel está fora e
    // desistir do índice; a saída é indexOnly, então ela vai junto do erro.
    const dica = message.includes("não existe")
      ? t.api.linkHintOtherMachine
      : "";
    return NextResponse.json({ error: `${message}${dica}` }, { status: 400 });
  }

  return NextResponse.json({ links: await readLinks(), indexOnly: body.indexOnly === true });
}

export async function DELETE(req: Request) {
  const t = COPY[await localeFromHeaders()];
  const slug = new URL(req.url).searchParams.get("slug")?.trim();
  if (!slug) return NextResponse.json({ error: t.api.slugMissing }, { status: 400 });
  await removeLink(slug);
  return NextResponse.json({ links: await readLinks() });
}
