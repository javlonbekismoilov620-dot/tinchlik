"use client";

import { useId } from "react";
import { useTheme } from "@/lib/preferences";
import { CANOPY, FOREST_DEPTH, HEADLAND, LONE_TREE, MILKY_WAY, NIGHT_HILLS, SEA_GLINTS, UNDERGROWTH, W, H, mulberry32, wavePath } from "./geometry";
import { MountainLake } from "./MountainLake";
import { Particles } from "./Particles";

const VB = `0 0 ${W} ${H}`;
const PAR = "xMidYMid slice";

function useSceneId() {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (name: string) => `env${raw}-${name}`;
}

/* ── O‘rmon ichida ─────────────────────────────────────────── */

export function ForestScene() {
  const [theme] = useTheme();
  const night = theme === "dark";
  const layers = night
    ? ["#1c2d2c", "#152423", "#0f1b1a", "#091211", "#040908"]
    : ["#c5cfc0", "#a9b6a4", "#869782", "#5f705c", "#3c4b3c"];
  const bg = night
    ? "linear-gradient(180deg,#081010 0%,#13211f 38%,#1e302e 62%,#0d1716 100%)"
    : "linear-gradient(180deg,#e7ead9 0%,#eef0e3 40%,#e3e7d8 62%,#cfd6c4 100%)";
  const fog = night ? "rgb(120 160 150 / 0.16)" : "rgb(250 250 240 / 0.6)";
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0" style={{ background: bg }} />
      {/* light falling through the canopy */}
      <div className="absolute inset-0 anim-glow" style={{ ["--dur" as string]: "12s" }}>
        {[8, 22, 37, 55, 71].map((left, i) => (
          <div
            key={left}
            className="absolute -top-[12%] h-[125%] origin-top"
            style={{
              left: `${left}%`,
              width: `${5 + (i % 3) * 4}%`,
              transform: "rotate(18deg)",
              background: night
                ? "linear-gradient(to bottom, rgb(190 215 225 / 0.11), transparent 78%)"
                : "linear-gradient(to bottom, rgb(255 244 205 / 0.75), transparent 82%)",
              filter: "blur(16px)",
            }}
          />
        ))}
      </div>
      {FOREST_DEPTH.map((layer) => (
        <div key={layer.depth} className="absolute inset-0" style={layer.depth === 0 ? { filter: "blur(1.5px)" } : undefined}>
          <svg viewBox={VB} preserveAspectRatio={PAR} className="h-full w-full">
            <path d={layer.trunks} fill={layers[layer.depth]} />
            <path d={layer.ground} fill={layers[layer.depth]} />
          </svg>
          {layer.depth < 3 && (
            <div
              className={`absolute inset-x-[-25%] ${layer.depth % 2 ? "anim-drift-reverse" : "anim-drift"}`}
              style={{ top: `${50 + layer.depth * 8}%`, height: "26%", ["--dur" as string]: `${90 + layer.depth * 30}s` }}
            >
              <div className="h-full w-full" style={{ background: `radial-gradient(50% 50% at 50% 50%, ${fog}, transparent)` }} />
            </div>
          )}
        </div>
      ))}
      <svg viewBox={VB} preserveAspectRatio={PAR} className="absolute inset-0 h-full w-full" style={{ filter: night ? "blur(1px)" : "blur(3px)" }}>
        <path d={CANOPY} fill={night ? "#030807" : "#8a9c86"} opacity={night ? 0.96 : 0.55} />
      </svg>
      <svg viewBox={VB} preserveAspectRatio={PAR} className="absolute inset-0 h-full w-full">
        <path d={UNDERGROWTH} fill={night ? "#030706" : "#34432f"} opacity={night ? 1 : 0.9} />
      </svg>
      <Particles modes={night ? ["fireflies"] : ["motes"]} density={night ? 1.4 : 1} seed={12} />
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_50%,rgb(0_0_0/0.28)_100%)]" />
    </div>
  );
}

/* ── Dengiz bo‘yida ────────────────────────────────────────── */

const SWELLS = [
  { y: 18, amp: 1.2, period: 140, speed: 4, op: 0.18 },
  { y: 52, amp: 2.2, period: 220, speed: 7, op: 0.2 },
  { y: 112, amp: 4, period: 340, speed: 11, op: 0.22 },
  { y: 200, amp: 7, period: 500, speed: 16, op: 0.26 },
  { y: 318, amp: 11, period: 680, speed: 22, op: 0.3 },
];

export function SeaScene() {
  const [theme] = useTheme();
  const night = theme === "dark";
  const id = useSceneId();
  const light = night ? "#e9edf6" : "#fff0d6";
  const deep = night ? "#050a14" : "#5d7a8f";
  // the moon sits high; the morning sun rests just above the horizon
  const orbPos = night ? "left-[84%] top-[27%] sm:left-[74%] sm:top-[19%]" : "left-[82%] top-[30%] sm:left-[72%] sm:top-[44%]";
  const pathPos = night ? "left-[84%] sm:left-[74%]" : "left-[82%] sm:left-[72%]";
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* sky */}
      <div
        className="absolute inset-x-0 top-0 h-[56%]"
        style={{
          background: night
            ? "linear-gradient(180deg,#03060e 0%,#0a1426 55%,#1d2b47 100%)"
            : "linear-gradient(180deg,#b5c7d4 0%,#dfe2dc 55%,#f7dcbd 100%)",
        }}
      />
      {night && (
        <div className="absolute inset-x-0 top-0 h-[56%]">
          <Particles modes={["stars"]} skyFraction={1} density={1.1} seed={21} />
        </div>
      )}
      {/* sea */}
      <div
        className="absolute inset-x-0 top-[56%] bottom-0"
        style={{
          background: night
            ? "linear-gradient(180deg,#14243f 0%,#0b1629 35%,#050a14 100%)"
            : "linear-gradient(180deg,#c3d0d7 0%,#a3b7c5 35%,#6f8b9e 100%)",
        }}
      />
      {/* atmospheric glow around the light source */}
      <div
        className={`absolute h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full ${orbPos}`}
        style={{ background: `radial-gradient(closest-side, ${night ? "rgb(200 210 235 / 0.16)" : "rgb(255 226 186 / 0.75)"}, transparent)` }}
      />
      {/* moon or sun */}
      <div
        className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${orbPos}`}
        style={{
          width: night ? "clamp(26px,3.2vmin,46px)" : "clamp(40px,5vmin,72px)",
          height: night ? "clamp(26px,3.2vmin,46px)" : "clamp(40px,5vmin,72px)",
          background: night ? "radial-gradient(circle at 40% 38%, #fbfcff, #d9deea 70%, #c4cad8)" : "radial-gradient(circle, #fff8ea, #ffe6c2 70%, #ffd9a8)",
          boxShadow: night ? "0 0 40px 6px rgb(220 228 245 / 0.25)" : "0 0 70px 20px rgb(255 224 180 / 0.6)",
        }}
      />
      {/* headland and its faint reflection */}
      <div className="absolute bottom-[44%] left-0 w-[clamp(200px,34%,560px)]" style={{ aspectRatio: "520 / 112" }}>
        <svg viewBox="0 448 520 112" preserveAspectRatio="xMinYMax meet" className="h-full w-full">
          <path d={HEADLAND} fill={night ? "#0a1222" : "#8e9dab"} />
        </svg>
      </div>
      <div className="absolute top-[56%] left-0 w-[clamp(200px,34%,560px)] opacity-25 blur-[1px]" style={{ aspectRatio: "520 / 64", transform: "scaleY(-1)" }}>
        <svg viewBox="0 448 520 112" preserveAspectRatio="none" className="h-full w-full">
          <path d={HEADLAND} fill={night ? "#0a1222" : "#6f8496"} />
        </svg>
      </div>
      {/* swells moving towards the shore */}
      <svg viewBox="0 0 1600 440" preserveAspectRatio="none" className="absolute inset-x-0 top-[56%] h-[44%] w-full">
        <defs>
          <linearGradient id={id("swell")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={light} stopOpacity={night ? 0.08 : 0.22} />
            <stop offset="1" stopColor={deep} stopOpacity="0" />
          </linearGradient>
        </defs>
        {SWELLS.map((w, i) => (
          <g key={i} style={{ animation: `wave-shift ${w.period / w.speed}s linear infinite`, ["--shift" as string]: `-${w.period}px` }}>
            <path d={wavePath(w.y, w.amp, w.period, 1600 + w.period * 2, w.y + 60 + i * 14)} fill={`url(#${id("swell")})`} />
            <path
              d={wavePath(w.y, w.amp, w.period, 1600 + w.period * 2)}
              fill="none"
              stroke={light}
              strokeOpacity={w.op}
              strokeWidth={0.8 + i * 0.35}
              strokeDasharray={`${w.period * 0.18} ${w.period * 0.32} ${w.period * 0.08} ${w.period * 0.42}`}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ))}
      </svg>
      {/* the path of light across the water */}
      <div className={`absolute top-[56%] bottom-0 w-[46vmin] -translate-x-1/2 ${pathPos}`} style={{ filter: "blur(0.4px)" }}>
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(40% 70% at 50% 0%, ${night ? "rgb(220 228 245 / 0.18)" : "rgb(255 236 205 / 0.55)"}, transparent)`,
          }}
        />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          {SEA_GLINTS.map((g, i) => (
            <path
              key={i}
              d={g}
              stroke={light}
              strokeWidth={night ? 1.4 : 1.8}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className="anim-shimmer"
              style={{ ["--dur" as string]: `${3.2 + i * 1.1}s`, animationDelay: `${-i * 1.3}s`, opacity: night ? 0.75 : 0.9 }}
            />
          ))}
        </svg>
      </div>
      {/* the shore breathing in and out */}
      <div className="absolute inset-x-0 bottom-0 h-[12%]" style={{ animation: "shore 9s var(--ease-breath) infinite" }}>
        <svg viewBox={`0 0 ${W} 140`} preserveAspectRatio="none" className="h-full w-full">
          <path d={wavePath(34, 10, 460, W, 140)} fill={night ? "#121a28" : "#e8dcc6"} />
          <path d={wavePath(34, 10, 460, W)} fill="none" stroke={light} strokeOpacity={night ? 0.35 : 0.85} strokeWidth="3" vectorEffect="non-scaling-stroke" style={{ filter: "blur(1.5px)" }} />
        </svg>
      </div>
      {!night && <Particles modes={["motes"]} density={0.4} seed={4} />}
    </div>
  );
}

/* ── Yomg‘irli deraza ──────────────────────────────────────── */

const BOKEH = (() => {
  const rand = mulberry32(31);
  return Array.from({ length: 26 }, () => ({
    x: rand() * 100,
    y: 30 + rand() * 60,
    s: 4 + rand() * 12,
    warm: rand() < 0.62,
    o: 0.25 + rand() * 0.5,
  }));
})();

export function RainyWindowScene() {
  const [theme] = useTheme();
  const night = theme === "dark";
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background: night
            ? "linear-gradient(180deg, #0b121c 0%, #142131 55%, #1c2433 100%)"
            : "linear-gradient(180deg, #8e9ca9 0%, #a9b4bc 55%, #b7b6b0 100%)",
        }}
      />
      {/* blurred lights of a distant street beyond the glass */}
      <div className="absolute inset-0" style={{ filter: "blur(14px)" }}>
        {BOKEH.map((b, i) => (
          <span
            key={i}
            className="absolute rounded-full anim-glow"
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: `${b.s}vmin`,
              height: `${b.s}vmin`,
              opacity: night ? b.o : b.o * 0.6,
              background: b.warm ? "radial-gradient(closest-side, #f3c98b, transparent)" : "radial-gradient(closest-side, #9fc3d6, transparent)",
              ["--dur" as string]: `${6 + (i % 5) * 2}s`,
              animationDelay: `${-i * 0.7}s`,
            }}
          />
        ))}
      </div>
      <Particles modes={["rain"]} density={0.7} seed={5} />
      {/* the glass itself */}
      <div className="absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.07),transparent_40%,rgb(255_255_255/0.04)_70%,transparent)]" />
      <Particles modes={["glass"]} density={1} seed={9} />
      {/* window frame and a warm sill */}
      <div className="pointer-events-none absolute inset-0">
        {[16, 84].map((x) => (
          <div
            key={x}
            className="absolute inset-y-0 w-[1.8vmin] -translate-x-1/2"
            style={{
              left: `${x}%`,
              background: night ? "linear-gradient(90deg,#07090d,#161a22 45%,#07090d)" : "linear-gradient(90deg,#2f3338,#4a4f56 45%,#2f3338)",
            }}
          />
        ))}
        <div
          className="absolute inset-0 border-[3.2vmin]"
          style={{ borderColor: night ? "#0a0c11" : "#363a40", boxShadow: "inset 0 0 40px rgb(0 0 0 / 0.35)" }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[9%]"
          style={{ background: night ? "linear-gradient(#2a2018, #15100b)" : "linear-gradient(#7b6a58, #5a4c3e)" }}
        />
        <div className="absolute inset-x-0 bottom-[9%] h-[18%] bg-[linear-gradient(to_top,rgb(243_201_139/0.12),transparent)]" />
      </div>
    </div>
  );
}

/* ── Yulduzli tun ──────────────────────────────────────────── */

export function StarryNightScene() {
  const id = useSceneId();
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <svg viewBox={VB} preserveAspectRatio={PAR} className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id={id("sky")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#020409" />
            <stop offset="0.55" stopColor="#070d1c" />
            <stop offset="1" stopColor="#18213b" />
          </linearGradient>
          <filter id={id("haze")} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="38" />
          </filter>
          <filter id={id("lane")} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>
        <rect width={W} height={H} fill={`url(#${id("sky")})`} />
        {/* the Milky Way: a soft glow, a darker dust lane and a dense spray of faint stars */}
        <g filter={`url(#${id("haze")})`}>
          <path d="M120,1010 L1440,-70" stroke="rgb(150 160 205)" strokeOpacity="0.22" strokeWidth="300" strokeLinecap="round" />
          <path d="M520,700 L1120,210" stroke="rgb(235 215 200)" strokeOpacity="0.16" strokeWidth="170" strokeLinecap="round" />
        </g>
        <path d="M300,880 C600,640 820,520 1300,60" filter={`url(#${id("lane")})`} stroke="#03050c" strokeOpacity="0.5" strokeWidth="40" fill="none" />
        <path d={MILKY_WAY[0]} stroke="#cfd6ee" strokeOpacity="0.35" strokeWidth="1.3" strokeLinecap="round" />
        <path d={MILKY_WAY[1]} stroke="#e6e9f6" strokeOpacity="0.55" strokeWidth="1.9" strokeLinecap="round" />
        <path d={MILKY_WAY[2]} stroke="#fff6e8" strokeOpacity="0.75" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <Particles modes={["stars"]} skyFraction={0.85} density={1.6} seed={14} />
      {/* a faint glow of a distant town on the horizon */}
      <div className="absolute inset-x-0 bottom-[8%] h-[26%] bg-[radial-gradient(60%_70%_at_30%_100%,rgb(120_130_170/0.18),transparent)]" />
      <svg viewBox={VB} preserveAspectRatio={PAR} className="absolute inset-0 h-full w-full">
        <path d={NIGHT_HILLS.far} fill="#0a1121" />
        <path d={NIGHT_HILLS.near} fill="#03060c" />
        <path d={LONE_TREE.wood} fill="#03060c" />
        <path d={LONE_TREE.leaves} fill="#03060c" />
      </svg>
    </div>
  );
}

/* ── Tog‘lar bag‘rida ──────────────────────────────────────── */

export function MountainScene() {
  return <MountainLake placement="calm" />;
}
