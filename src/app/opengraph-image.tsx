import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SHARE_IMAGE } from "@/lib/metadata";

export const alt = SHARE_IMAGE.alt;
export const size = { width: SHARE_IMAGE.width, height: SHARE_IMAGE.height };
export const contentType = SHARE_IMAGE.type;

// read once at build time so the image can be prerendered
const newsreader = await readFile(join(process.cwd(), "assets/fonts/Newsreader-Regular.ttf"));

/** The shared preview: a still night over the mountains and the site's first line. */
export default function OpengraphImage() {
  const stars = [
    [140, 70, 2], [260, 140, 1.5], [420, 60, 1.8], [560, 120, 1.2], [700, 50, 2], [820, 150, 1.4], [930, 90, 1.6],
    [1060, 40, 1.3], [1130, 170, 1.8], [340, 210, 1.2], [620, 230, 1.1], [990, 240, 1.3], [80, 230, 1.4], [760, 260, 1],
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(180deg, #050912 0%, #0c1628 55%, #1d2d48 100%)",
          fontFamily: "Newsreader",
        }}
      >
        {stars.map(([x, y, r], i) => (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: 99, background: "rgba(236,229,216,0.75)" }} />
        ))}
        <div
          style={{
            position: "absolute",
            left: 880,
            top: 70,
            width: 260,
            height: 260,
            borderRadius: 999,
            background: "radial-gradient(circle, rgba(199,212,230,0.35) 0%, rgba(199,212,230,0) 70%)",
          }}
        />
        <div style={{ position: "absolute", left: 975, top: 165, width: 70, height: 70, borderRadius: 999, background: "#e9e6dc" }} />
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a8bad6" stopOpacity="0" />
              <stop offset="1" stopColor="#a8bad6" stopOpacity="0.14" />
            </linearGradient>
          </defs>
          <path d="M0 468 C 120 440, 210 400, 310 418 S 500 470, 620 430 S 840 378, 960 404 S 1130 446, 1200 424 V630 H0 Z" fill="#1b2a42" />
          <rect x="0" y="420" width="1200" height="110" fill="url(#mist)" />
          <path d="M0 520 C 150 488, 270 486, 390 504 S 630 536, 770 498 S 1010 484, 1200 512 V630 H0 Z" fill="#142034" />
          <path d="M0 572 C 200 548, 380 566, 560 552 S 900 538, 1200 560 V630 H0 Z" fill="#0b1322" />
        </svg>
        <div style={{ position: "absolute", left: 96, top: 104, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 26, letterSpacing: 12, color: "#bdb7ac" }}>SUKUN</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 30, fontSize: 80, lineHeight: 1.08, color: "#ece5d8", letterSpacing: -1.5 }}>
            <span>Ba’zan shunchaki</span>
            <span>tinchlik kerak.</span>
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 34, color: "#bdb7ac" }}>Ko‘ngilga taskin, qalbga osoyishtalik</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Newsreader", data: newsreader, style: "normal", weight: 400 }] },
  );
}
