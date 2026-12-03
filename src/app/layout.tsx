import type { Metadata, Viewport } from "next";
import { Inter, Newsreader } from "next/font/google";
import { SiteFooter } from "@/components/chrome/SiteFooter";
import { SiteHeader } from "@/components/chrome/SiteHeader";
import { MiniPlayer } from "@/components/sound/MiniPlayer";
import { SITE } from "@/content/nav";
import { SHARED_OPEN_GRAPH } from "@/lib/metadata";
import { PreferencesProvider, themeBootScript } from "@/lib/preferences";
import { SoundProvider } from "@/lib/sound/SoundProvider";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: SITE.title,
    template: "%s · SUKUN",
  },
  description: SITE.description,
  applicationName: "SUKUN",
  keywords: ["sukun", "tinchlik", "osoyishtalik", "nafas mashqi", "tabiat tovushlari", "ko‘ngilga taskin", "o‘zbek tilida"],
  alternates: { canonical: "/" },
  openGraph: {
    ...SHARED_OPEN_GRAPH,
    title: SITE.title,
    description: SITE.description,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3efe7" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0f1a" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className={`${newsreader.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="min-h-dvh">
        <a
          href="#asosiy"
          className="fixed top-3 left-3 z-[200] -translate-y-24 rounded-full bg-btn px-5 py-3 text-sm text-btn-ink transition-transform focus:translate-y-0"
        >
          Asosiy mazmunga o‘tish
        </a>
        <PreferencesProvider>
          <SoundProvider>
            <SiteHeader />
            <main id="asosiy" tabIndex={-1} className="outline-none">
              {children}
            </main>
            <SiteFooter />
            <MiniPlayer />
          </SoundProvider>
        </PreferencesProvider>
      </body>
    </html>
  );
}
