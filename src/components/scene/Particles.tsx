"use client";

import { useEffect, useRef } from "react";
import { useCalmMotion } from "@/lib/preferences";
import { mulberry32 } from "./geometry";

export type ParticleMode = "stars" | "motes" | "fireflies" | "rain" | "glass" | "spray";

type Props = {
  modes: ParticleMode[];
  /** portion of the canvas (from the top) where stars may appear */
  skyFraction?: number;
  /** overall density multiplier */
  density?: number;
  className?: string;
  seed?: number;
};

type Star = { x: number; y: number; r: number; base: number; speed: number; phase: number; warm: boolean };
type Mote = { x: number; y: number; r: number; vx: number; vy: number; phase: number; a: number };
type Fly = { x: number; y: number; vx: number; vy: number; phase: number; speed: number };
type Drop = { x: number; y: number; len: number; v: number; a: number };
type Bead = { x: number; y: number; r: number; v: number; still: number; trail: number };
type Shooting = { x: number; y: number; vx: number; vy: number; life: number } | null;

/**
 * One lightweight canvas that paints the "living" parts of a scene:
 * twinkling stars, drifting light motes, fireflies, rain, droplets on glass.
 * It pauses when off-screen or when the tab is hidden, caps pixel density,
 * and renders a single still frame when the visitor prefers less motion.
 */
export function Particles({ modes, skyFraction = 0.6, density = 1, className, seed = 3 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const calm = useCalmMotion();
  const modesKey = modes.join(",");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const active = new Set(modesKey.split(",") as ParticleMode[]);

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    let running = false;
    let last = performance.now();
    const rand = mulberry32(seed);

    let stars: Star[] = [];
    let motes: Mote[] = [];
    let flies: Fly[] = [];
    let drops: Drop[] = [];
    let beads: Bead[] = [];
    let shooting: Shooting = null;
    let nextShooting = 9000 + rand() * 14000;

    const build = () => {
      const area = (w * h) / (1440 * 900);
      const k = Math.max(0.35, Math.min(1.6, area)) * density;
      stars = active.has("stars")
        ? Array.from({ length: Math.round(260 * k) }, () => {
            const y = Math.pow(rand(), 1.35) * h * skyFraction;
            return {
              x: rand() * w,
              y,
              r: rand() < 0.06 ? 1.1 + rand() * 0.7 : 0.35 + rand() * 0.6,
              base: 0.25 + rand() * 0.6,
              speed: 0.3 + rand() * 1.4,
              phase: rand() * Math.PI * 2,
              warm: rand() < 0.18,
            };
          })
        : [];
      motes = active.has("motes")
        ? Array.from({ length: Math.round(46 * k) }, () => ({
            x: rand() * w,
            y: rand() * h,
            r: 0.8 + rand() * 2.2,
            vx: 4 + rand() * 9,
            vy: -2 - rand() * 5,
            phase: rand() * Math.PI * 2,
            a: 0.18 + rand() * 0.4,
          }))
        : [];
      flies = active.has("fireflies")
        ? Array.from({ length: Math.round(16 * k) }, () => ({
            x: rand() * w,
            y: h * (0.68 + rand() * 0.3),
            vx: 0,
            vy: 0,
            phase: rand() * Math.PI * 2,
            speed: 0.4 + rand() * 0.8,
          }))
        : [];
      drops = active.has("rain") || active.has("spray")
        ? Array.from({ length: Math.round((active.has("spray") ? 60 : 220) * k) }, () => ({
            x: rand() * w * 1.2 - w * 0.1,
            y: rand() * h,
            len: 10 + rand() * 22,
            v: 700 + rand() * 500,
            a: 0.08 + rand() * 0.22,
          }))
        : [];
      beads = active.has("glass")
        ? Array.from({ length: Math.round(140 * k) }, () => ({
            x: rand() * w,
            y: rand() * h,
            r: 0.8 + Math.pow(rand(), 3) * 5.5,
            v: 0,
            still: rand() * 6000,
            trail: 0,
          }))
        : [];
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      if (!running) draw(0, performance.now());
    };

    const draw = (dt: number, now: number) => {
      ctx.clearRect(0, 0, w, h);
      const t = now / 1000;

      for (const s of stars) {
        const tw = calm ? s.base : s.base * (0.65 + 0.35 * Math.sin(t * s.speed + s.phase));
        ctx.globalAlpha = tw;
        ctx.fillStyle = s.warm ? "#f3e6c8" : "#e8eefc";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (s.r > 1.1) {
          ctx.globalAlpha = tw * 0.18;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (active.has("stars") && !calm) {
        nextShooting -= dt;
        if (!shooting && nextShooting <= 0) {
          shooting = {
            x: w * (0.2 + rand() * 0.6),
            y: h * skyFraction * (0.05 + rand() * 0.35),
            vx: (rand() < 0.5 ? -1 : 1) * (380 + rand() * 260),
            vy: 120 + rand() * 120,
            life: 1,
          };
          nextShooting = 16000 + rand() * 24000;
        }
        if (shooting) {
          const s = shooting;
          s.x += (s.vx * dt) / 1000;
          s.y += (s.vy * dt) / 1000;
          s.life -= dt / 1100;
          const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 0.22, s.y - s.vy * 0.22);
          g.addColorStop(0, `rgba(240,244,255,${Math.max(0, s.life) * 0.8})`);
          g.addColorStop(1, "rgba(240,244,255,0)");
          ctx.globalAlpha = 1;
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - s.vx * 0.22, s.y - s.vy * 0.22);
          ctx.stroke();
          if (s.life <= 0) shooting = null;
        }
      }

      for (const m of motes) {
        if (!calm) {
          m.x += (m.vx * dt) / 1000 + Math.sin(t * 0.6 + m.phase) * 0.15;
          m.y += (m.vy * dt) / 1000 + Math.cos(t * 0.4 + m.phase) * 0.12;
          if (m.x > w + 10) m.x = -10;
          if (m.y < -10) m.y = h + 10;
        }
        const a = m.a * (0.6 + 0.4 * Math.sin(t * 0.8 + m.phase));
        const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3);
        g.addColorStop(0, `rgba(255,246,226,${a})`);
        g.addColorStop(1, "rgba(255,246,226,0)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 3, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const fl of flies) {
        if (!calm) {
          fl.vx += (rand() - 0.5) * 0.06 * fl.speed;
          fl.vy += (rand() - 0.5) * 0.06 * fl.speed;
          fl.vx *= 0.985;
          fl.vy *= 0.985;
          fl.x += fl.vx;
          fl.y += fl.vy;
          if (fl.x < 0) fl.x = w;
          if (fl.x > w) fl.x = 0;
          if (fl.y < h * 0.62) fl.vy += 0.02;
          if (fl.y > h * 0.98) fl.vy -= 0.02;
        }
        const pulse = Math.max(0, Math.sin(t * fl.speed * 1.6 + fl.phase));
        const a = 0.15 + pulse * 0.75;
        const g = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, 9);
        g.addColorStop(0, `rgba(236,240,170,${a})`);
        g.addColorStop(0.25, `rgba(214,226,140,${a * 0.45})`);
        g.addColorStop(1, "rgba(214,226,140,0)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, 9, 0, Math.PI * 2);
        ctx.fill();
      }

      if (drops.length) {
        const spray = active.has("spray");
        ctx.lineCap = "round";
        ctx.strokeStyle = spray ? "#ffffff" : "#c9d6e6";
        ctx.lineWidth = 1;
        for (const d of drops) {
          if (!calm) {
            d.y += (d.v * dt) / 1000;
            d.x += (d.v * 0.08 * dt) / 1000;
            if (d.y > h + d.len) {
              d.y = -d.len - rand() * 40;
              d.x = rand() * w * 1.2 - w * 0.1;
            }
          }
          ctx.globalAlpha = d.a;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - d.len * 0.08, d.y - d.len);
          ctx.stroke();
        }
      }

      for (const b of beads) {
        if (!calm) {
          if (b.v === 0) {
            b.still -= dt;
            if (b.still <= 0 && b.r > 2.6) b.v = 20 + rand() * 60;
            else if (b.still <= 0) b.still = 2000 + rand() * 6000;
          } else {
            b.y += (b.v * dt) / 1000;
            b.x += Math.sin(b.y * 0.05) * 0.15;
            b.trail = Math.min(70, b.trail + (b.v * dt) / 1000);
            if (rand() < 0.01) b.v = 0;
            if (b.y > h + 10) {
              b.y = -10;
              b.x = rand() * w;
              b.v = 0;
              b.trail = 0;
              b.still = 1000 + rand() * 5000;
            }
          }
        }
        if (b.trail > 2) {
          ctx.globalAlpha = 0.12;
          ctx.strokeStyle = "#dfe8f2";
          ctx.lineWidth = Math.max(0.6, b.r * 0.5);
          ctx.beginPath();
          ctx.moveTo(b.x, b.y - b.trail);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        const g = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.35, 0, b.x, b.y, b.r);
        g.addColorStop(0, "rgba(255,255,255,0.55)");
        g.addColorStop(0.6, "rgba(210,224,240,0.16)");
        g.addColorStop(1, "rgba(20,30,45,0.28)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, b.r * 0.9, b.r, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      draw(dt, now);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || calm || !visible || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);

    resize();
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [modesKey, skyFraction, density, calm, seed]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className ?? "absolute inset-0 h-full w-full"} />;
}
