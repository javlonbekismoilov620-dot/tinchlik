"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useId } from "react";
import { useCalmMotion, useTheme } from "@/lib/preferences";
import { H, HORIZON, MOUNTAINS, W, mulberry32 } from "./geometry";
import { Particles } from "./Particles";

const VB = `0 0 ${W} ${H}`;

/** short, uneven glints of light on the water */
const GLINTS = [21, 34].map((seed) => {
  const rand = mulberry32(seed);
  let d = "";
  for (let i = 0; i < 16; i++) {
    const y = HORIZON + 14 + Math.pow(rand(), 1.4) * (H - HORIZON - 30);
    const len = 18 + rand() * 90 * (0.4 + (y - HORIZON) / (H - HORIZON));
    const x = rand() * (W - len);
    d += `M${x.toFixed(1)},${y.toFixed(1)} h${len.toFixed(1)} `;
  }
  return d.trim();
});

/**
 * The moon (night) and the low sun (morning) live in an HTML layer so they
 * stay visible on every screen shape. The horizon line of the slice-scaled
 * SVG is max(71.2% of the height, 13.25% of the width + 50% of the height),
 * which we can express with container query units.
 */
const MOON_PLACEMENT = {
  hero: { moon: "top-[17%] left-[74%]", x: "left-[74%]" },
  // on the calming page the moon stays clear of the heading on narrow screens
  calm: { moon: "top-[26%] left-[86%] sm:top-[17%] sm:left-[74%]", x: "left-[86%] sm:left-[74%]" },
} as const;

function Celestial({ placement }: { placement: keyof typeof MOON_PLACEMENT }) {
  const p = MOON_PLACEMENT[placement];
  return (
    <div className="pointer-events-none absolute inset-0 [container-type:size]">
      <div className="only-night absolute inset-0">
        <div className={`absolute ${p.moon} h-[34cqmin] w-[34cqmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(214_224_242/0.26),rgb(182_196_222/0.08)_45%,transparent)] anim-glow`} style={{ ["--dur" as string]: "10s" }} />
        <div className={`absolute ${p.moon} h-[5.2cqmin] max-h-14 min-h-9 w-[5.2cqmin] max-w-14 min-w-9 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_40%_38%,#f6f2e6,#e2dccb_62%,#cfc8b5)] shadow-[0_0_40px_6px_rgb(220_228_245/0.22)]`} />
        <div className={`absolute ${p.x} h-[26%] w-[9cqmin] -translate-x-1/2 bg-[repeating-linear-gradient(to_bottom,rgb(232_238_248/0.5)_0_2px,transparent_2px_9px)] opacity-60 [mask-image:radial-gradient(50%_100%_at_50%_0%,#000_10%,transparent_80%)] anim-shimmer`} style={{ top: "max(71.2cqh, calc(13.25cqw + 50cqh))", ["--dur" as string]: "6s" }} />
      </div>
      <div className="only-morning absolute inset-0">
        <div className="absolute left-[36%] h-[90cqmin] w-[140cqmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_244_220/0.95),rgb(255_230_189/0.5)_30%,transparent)]" style={{ top: "calc(max(71.2cqh, calc(13.25cqw + 50cqh)) - 9cqh)" }} />
        <div className="absolute left-[36%] h-[18cqh] w-[40cqmin] -translate-x-1/2 bg-[radial-gradient(50%_50%_at_50%_0%,rgb(255_241_214/0.55),transparent)]" style={{ top: "max(71.2cqh, calc(13.25cqw + 50cqh))" }} />
      </div>
    </div>
  );
}
const PAR = "xMidYMid slice";

/**
 * "Tog‘lar bag‘rida" — a hand-built, fully procedural mountain lake.
 * Dark theme: a still night under the stars. Light theme: morning mist.
 * Layers are separate elements so drifting mist and pointer parallax are
 * GPU-composited transforms; the heavy SVG never repaints while it moves.
 */
export function MountainLake({
  parallax = true,
  quiet = false,
  placement = "hero",
}: {
  parallax?: boolean;
  quiet?: boolean;
  placement?: keyof typeof MOON_PLACEMENT;
}) {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (name: string) => `ml${raw}-${name}`;
  const [theme] = useTheme();
  const calm = useCalmMotion();

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 22, damping: 18, mass: 1.2 });
  const sy = useSpring(py, { stiffness: 22, damping: 18, mass: 1.2 });
  const farX = useTransform(sx, (v) => v * -5);
  const midX = useTransform(sx, (v) => v * -11);
  const nearX = useTransform(sx, (v) => v * -20);
  const frontX = useTransform(sx, (v) => v * -34);
  const skyY = useTransform(sy, (v) => v * -4);

  useEffect(() => {
    if (!parallax || calm) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      px.set((e.clientX / window.innerWidth - 0.5) * 2);
      py.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [parallax, calm, px, py]);

  const reflection = (path: string, extra?: string) => (
    <g mask={`url(#${id("fade")})`} filter={`url(#${id("water")})`} style={{ opacity: "var(--reflection-alpha)" }}>
      <g transform={`matrix(1 0 0 -1 0 ${HORIZON * 2})`}>
        <path d={path} className="scene-fill" style={{ fill: extra }} />
      </g>
    </g>
  );

  const sharedDefs = (
    <defs>
      <linearGradient id={id("fadeGrad")} x1="0" y1={HORIZON} x2="0" y2={H} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#fff" stopOpacity="1" />
        <stop offset="0.55" stopColor="#fff" stopOpacity="0.35" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <mask id={id("fade")} maskUnits="userSpaceOnUse" x="0" y={HORIZON} width={W} height={H - HORIZON}>
        <rect x="0" y={HORIZON} width={W} height={H - HORIZON} fill={`url(#${id("fadeGrad")})`} />
      </mask>
      <filter id={id("water")} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.0025 0.07" numOctaves="2" seed="4" />
        <feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  );

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* sky + lake base */}
      <motion.svg viewBox={VB} preserveAspectRatio={PAR} className="absolute inset-0 h-full w-full" style={{ y: skyY }}>
        <defs>
          <linearGradient id={id("sky")} x1="0" y1="0" x2="0" y2={HORIZON} gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: "var(--sky-1)" }} />
            <stop offset="0.62" style={{ stopColor: "var(--sky-2)" }} />
            <stop offset="1" style={{ stopColor: "var(--sky-3)" }} />
          </linearGradient>
          <linearGradient id={id("lake")} x1="0" y1={HORIZON} x2="0" y2={H} gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: "var(--lake-1)" }} />
            <stop offset="1" style={{ stopColor: "var(--lake-2)" }} />
          </linearGradient>
        </defs>
        <rect width={W} height={HORIZON + 2} fill={`url(#${id("sky")})`} className="scene-fill" />
        <rect y={HORIZON} width={W} height={H - HORIZON} fill={`url(#${id("lake")})`} />
      </motion.svg>

      <Celestial placement={placement} />

      {/* stars (night) / floating light (morning) */}
      {!quiet && (
        <Particles modes={theme === "dark" ? ["stars"] : ["motes"]} skyFraction={0.62} density={theme === "dark" ? 1 : 0.6} />
      )}

      {/* slow clouds */}
      <div className="absolute inset-x-[-20%] top-[6%] h-[38%] anim-drift" style={{ ["--dur" as string]: "160s" }}>
        <div className="absolute left-[8%] top-[18%] h-[34%] w-[46%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(var(--cloud-color)/0.38),transparent)]" />
        <div className="absolute left-[44%] top-[4%] h-[24%] w-[38%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(var(--cloud-color)/0.26),transparent)]" />
        <div className="absolute left-[64%] top-[40%] h-[30%] w-[52%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(var(--cloud-color)/0.3),transparent)]" />
      </div>

      {/* far ridge */}
      <motion.div className="absolute inset-[-3%]" style={{ x: farX }}>
        <svg viewBox={VB} preserveAspectRatio={PAR} className="h-full w-full">
          {sharedDefs}
          <path d={MOUNTAINS.far} className="scene-fill" style={{ fill: "var(--ridge-far)" }} />
          {reflection(MOUNTAINS.far, "var(--ridge-far)")}
        </svg>
      </motion.div>

      {/* mist between ridges */}
      <div className="absolute inset-x-[-25%] top-[50%] h-[22%] anim-drift" style={{ ["--dur" as string]: "90s" }}>
        <div className="h-full w-full bg-[radial-gradient(50%_50%_at_50%_50%,rgb(var(--mist-color)/var(--mist-alpha)),transparent)]" />
      </div>

      {/* middle ridge */}
      <motion.div className="absolute inset-[-3%]" style={{ x: midX }}>
        <svg viewBox={VB} preserveAspectRatio={PAR} className="h-full w-full">
          <path d={MOUNTAINS.mid} className="scene-fill" style={{ fill: "var(--ridge-mid)" }} />
          <path d={MOUNTAINS.midPines} className="scene-fill" style={{ fill: "var(--ridge-mid)" }} />
          {reflection(MOUNTAINS.mid, "var(--ridge-mid)")}
        </svg>
      </motion.div>

      <div className="absolute inset-x-[-30%] top-[60%] h-[16%] anim-drift-reverse" style={{ ["--dur" as string]: "110s" }}>
        <div className="h-full w-full bg-[radial-gradient(50%_50%_at_40%_50%,rgb(var(--mist-color)/var(--mist-alpha)),transparent)]" />
      </div>

      {/* near ridge with pines */}
      <motion.div className="absolute inset-[-3%]" style={{ x: nearX }}>
        <svg viewBox={VB} preserveAspectRatio={PAR} className="h-full w-full">
          <path d={MOUNTAINS.near} className="scene-fill" style={{ fill: "var(--ridge-near)" }} />
          <path d={MOUNTAINS.nearPines} className="scene-fill" style={{ fill: "var(--ridge-near)" }} />
          {reflection(`${MOUNTAINS.near} ${MOUNTAINS.nearPines}`, "var(--ridge-near)")}
        </svg>
      </motion.div>

      {/* low mist hugging the water */}
      <div className="absolute inset-x-[-20%] top-[66%] h-[12%] anim-drift" style={{ ["--dur" as string]: "70s" }}>
        <div className="h-full w-full bg-[radial-gradient(50%_50%_at_60%_50%,rgb(var(--mist-color)/calc(var(--mist-alpha)*0.9)),transparent)]" />
      </div>

      {/* water shimmer */}
      <svg viewBox={VB} preserveAspectRatio={PAR} className="absolute inset-0 h-full w-full anim-shimmer" style={{ ["--dur" as string]: "8s" }}>
        <path d={GLINTS[0]} style={{ stroke: "var(--shimmer)" }} strokeWidth="1.4" strokeLinecap="round" fill="none" />
      </svg>
      <svg viewBox={VB} preserveAspectRatio={PAR} className="absolute inset-0 h-full w-full anim-shimmer" style={{ ["--dur" as string]: "11s", animationDelay: "-4s" }}>
        <path d={GLINTS[1]} style={{ stroke: "var(--shimmer)" }} strokeWidth="1.1" strokeLinecap="round" fill="none" />
      </svg>

      {!quiet && theme === "dark" && <Particles modes={["fireflies"]} density={0.8} seed={8} />}

      {/* foreground reeds */}
      <motion.div className="absolute inset-[-4%]" style={{ x: frontX }}>
        <svg viewBox={VB} preserveAspectRatio={PAR} className="h-full w-full">
          <path d={MOUNTAINS.reedsLeft} className="scene-fill" style={{ fill: "var(--ridge-front)" }} />
          <path d={MOUNTAINS.reedsRight} className="scene-fill" style={{ fill: "var(--ridge-front)" }} />
        </svg>
      </motion.div>

      {/* soft vignette for legibility */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_40%,transparent_40%,color-mix(in_oklab,var(--bg)_55%,transparent)_100%)]" />
    </div>
  );
}
