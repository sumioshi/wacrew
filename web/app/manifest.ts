import type { MetadataRoute } from "next";
import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";

/** Manifest de PWA: torna o painel instalável (Dock do Mac, janela própria). */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const t = COPY[await localeFromHeaders()];
  return {
    name: "WACrew",
    short_name: "WACrew",
    description: t.general.manifestDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#eef0f3",
    theme_color: "#eef0f3",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
