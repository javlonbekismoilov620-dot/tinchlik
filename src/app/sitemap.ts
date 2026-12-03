import type { MetadataRoute } from "next";
import { SITE } from "@/content/nav";

/** Updated by hand when page content changes meaningfully. */
const UPDATED = "2026-12-03";

const ROUTES: Array<[path: string, priority: number, freq: MetadataRoute.Sitemap[number]["changeFrequency"]]> = [
  ["/", 1, "monthly"],
  ["/tinchlanish", 0.9, "monthly"],
  ["/tovushlar", 0.9, "monthly"],
  ["/taskin", 0.8, "monthly"],
  ["/qalbga-yaqin", 0.8, "monthly"],
  ["/kongildosh", 0.7, "monthly"],
  ["/kundalik", 0.7, "monthly"],
  ["/haqida", 0.5, "yearly"],
  ["/maxfiylik", 0.4, "yearly"],
];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map(([path, priority, changeFrequency]) => ({
    url: `${SITE.url}${path === "/" ? "" : path}`,
    lastModified: UPDATED,
    changeFrequency,
    priority,
  }));
}
