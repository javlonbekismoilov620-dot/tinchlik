import type { Metadata } from "next";

/** The share image drawn by `app/opengraph-image.tsx`, which reads its size and alt text from here. */
export const SHARE_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "SUKUN — Ko‘ngilga taskin, qalbga osoyishtalik. Tun osmoni ostidagi sokin tog‘lar.",
} as const;

/** Open Graph fields every page shares. */
export const SHARED_OPEN_GRAPH = { type: "website", locale: "uz_UZ", siteName: "SUKUN" } as const;

/**
 * Metadata for one page. Next.js merges `openGraph` and `twitter` shallowly: a page that sets them replaces the
 * layout's values, including the share image from `opengraph-image.tsx`. So each page sets them in full, image
 * included; otherwise a shared link would show the home page's title and address, or no picture.
 */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: `/${string}` }): Metadata {
  const shareTitle = `${title} · SUKUN`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...SHARED_OPEN_GRAPH, title: shareTitle, description, url: path, images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [SHARE_IMAGE] },
  };
}
