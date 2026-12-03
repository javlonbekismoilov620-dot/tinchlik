import type { SVGProps } from "react";

type Name =
  | "play"
  | "pause"
  | "stop"
  | "close"
  | "menu"
  | "sun"
  | "moon"
  | "bookmark"
  | "bookmark-filled"
  | "trash"
  | "search"
  | "lock"
  | "unlock"
  | "send"
  | "arrow-right"
  | "arrow-left"
  | "arrow-down"
  | "volume"
  | "volume-off"
  | "moon-clock"
  | "refresh"
  | "download"
  | "share"
  | "leaf"
  | "plus"
  | "check"
  | "info";

const paths: Record<Name, React.ReactNode> = {
  play: <path d="M8 5.5v13l10.5-6.5L8 5.5Z" fill="currentColor" stroke="none" />,
  pause: (
    <>
      <rect x="7" y="5.5" width="3.2" height="13" rx="1" fill="currentColor" stroke="none" />
      <rect x="13.8" y="5.5" width="3.2" height="13" rx="1" fill="currentColor" stroke="none" />
    </>
  ),
  stop: <rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor" stroke="none" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  menu: <path d="M4 9h16M4 15h10" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </>
  ),
  moon: <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" />,
  bookmark: <path d="M6.5 4.5h11v15l-5.5-4-5.5 4v-15Z" />,
  "bookmark-filled": <path d="M6.5 4.5h11v15l-5.5-4-5.5 4v-15Z" fill="currentColor" />,
  trash: <path d="M4.5 7h15M9.5 7V5h5v2M6.5 7l1 12.5h9l1-12.5M10 10.5v6M14 10.5v6" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="m20 20-4.5-4.5" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </>
  ),
  unlock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 6.8-1.2" />
    </>
  ),
  send: <path d="M4.5 12h14M13 6.5 18.5 12 13 17.5" />,
  "arrow-right": <path d="M4.5 12h15M14 6.5l5.5 5.5-5.5 5.5" />,
  "arrow-left": <path d="M19.5 12h-15M10 6.5 4.5 12l5.5 5.5" />,
  "arrow-down": <path d="M12 4.5v15M6.5 14l5.5 5.5 5.5-5.5" />,
  volume: (
    <>
      <path d="M4.5 9.5h3l4.5-4v13l-4.5-4h-3v-5Z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  "volume-off": (
    <>
      <path d="M4.5 9.5h3l4.5-4v13l-4.5-4h-3v-5Z" />
      <path d="m16 9.5 5 5M21 9.5l-5 5" />
    </>
  ),
  "moon-clock": (
    <>
      <path d="M15 4.8A7.8 7.8 0 1 0 19.2 15" />
      <path d="M12 8v4.5l3 1.8" />
    </>
  ),
  refresh: <path d="M19 12a7 7 0 1 1-2.1-5M19 4.5V8h-3.5" />,
  download: <path d="M12 4.5v11M7 11l5 5 5-5M5 19.5h14" />,
  share: <path d="M12 15V4.5M7.5 9 12 4.5 16.5 9M6 13v6.5h12V13" />,
  leaf: <path d="M5 19c0-8 5-13.5 14-14-0.5 9-6 14-14 14Zm0 0 7-7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5M12 7.8v.4" />
    </>
  ),
};

export function Icon({ name, size = 20, ...rest }: { name: Name; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}
