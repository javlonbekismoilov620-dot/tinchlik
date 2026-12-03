import type { MetadataRoute } from "next";
import { SITE } from "@/content/nav";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.title,
    short_name: "SUKUN",
    description: SITE.description,
    lang: "uz",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0a0f1a",
    theme_color: "#0a0f1a",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
