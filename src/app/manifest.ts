import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "لمّة — اكتشف مذاق السودان",
    short_name: "لمّة",
    description: SITE_DESCRIPTION,
    lang: "ar",
    dir: "rtl",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#f7f2e9",
    theme_color: "#962632",
    categories: ["food", "shopping", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "تصفح المطاعم", url: "/places?kind=restaurant", description: "كل المطاعم في السودان" },
      { name: "تصفح الكافيهات", url: "/places?kind=cafe", description: "كل الكافيهات في السودان" },
      { name: "سلّتي", url: "/cart", description: "أكمل طلبك" },
    ],
  };
}
