import type { Metadata } from "next";
import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { LinksView } from "./LinksView";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: COPY[await localeFromHeaders()].links.title };
}

export default function LinksPage() {
  return <LinksView />;
}
