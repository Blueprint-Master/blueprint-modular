import type { MetadataRoute } from "next";

const FAVICON_V = typeof process !== "undefined" && process.env?.NEXT_PUBLIC_FAVICON_V ? `?v=${process.env.NEXT_PUBLIC_FAVICON_V}` : "";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Blueprint Modular",
    short_name: "Blueprint Modular",
    description: "Studio .modular · Composer, vérifier et exporter des interfaces.",
    start_url: "/studio",
    scope: "/",
    display: "standalone",
    display_override: ["window-controls-overlay"],
    orientation: "any",
    background_color: "#0a1626",
    theme_color: "#0a1626",
    lang: "fr",
    icons: [
      { src: `/img/icon-pwa-192.png${FAVICON_V}`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `/img/icon-pwa-512.png${FAVICON_V}`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `/img/icon-maskable-192.png${FAVICON_V}`, sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: `/img/icon-maskable-512.png${FAVICON_V}`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    categories: ["developer-tools", "productivity", "business"],
    shortcuts: [
      { name: "Sandbox", short_name: "Sandbox", url: "/sandbox", description: "Tester les composants BPM" },
      { name: "Composants", short_name: "Composants", url: "/composants", description: "Catalogue des composants BPM" },
      { name: "Modules", short_name: "Modules", url: "/modules", description: "Modules prêts à l'emploi" },
    ],
  };
}
