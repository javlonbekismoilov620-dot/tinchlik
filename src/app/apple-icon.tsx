import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon: the SUKUN mark (a sun resting on the horizon) on a night sky. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "linear-gradient(180deg, #0a0f1a 0%, #1b2a42 100%)" }}>
        <svg width="180" height="180" viewBox="0 0 64 64">
          <circle cx="32" cy="26.5" r="9.5" fill="none" stroke="#ece5d8" strokeWidth="2.6" />
          <path d="M10 40h44" stroke="#ece5d8" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M18.5 47.5h27M26 54h12" stroke="#ece5d8" strokeWidth="2.6" strokeLinecap="round" opacity="0.55" />
        </svg>
      </div>
    ),
    size,
  );
}
