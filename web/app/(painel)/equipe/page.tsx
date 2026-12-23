import type { Metadata } from "next";
import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { EquipeView } from "./EquipeView";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: COPY[await localeFromHeaders()].team.title };
}

export default function EquipePage() {
  return <EquipeView />;
}
