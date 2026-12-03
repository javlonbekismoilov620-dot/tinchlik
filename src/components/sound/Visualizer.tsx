"use client";

import { useEffect, useRef } from "react";
import { SOUND_BY_ID, type SoundId } from "@/content/sounds";
import { useCalmMotion } from "@/lib/preferences";
import { useSound } from "@/lib/sound/SoundProvider";

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * An organic, breathing ring that listens to the mix. With nothing playing it
 * simply breathes; with sound, its edge ripples gently with the spectrum.
 */
export function Visualizer({ className, label }: { className?: string; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { active, paused, getAnalyser } = useSound();
  const calm = useCalmMotion();
  const activeRef = useRef<SoundId[]>(active);
  const pausedRef = useRef(paused);

  useEffect(() => {
    activeRef.current = active;
    pausedRef.current = paused;
  }, [active, paused]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let w = 0;
    let h = 0;
    const smooth = new Float32Array(96);
    let level = 0;
    let color: [number, number, number] = [160, 180, 200];

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    let data: Uint8Array<ArrayBuffer> | null = null;

    const draw = (now: number) => {
      const t = now / 1000;
      const analyser = getAnalyser();
      const ids = activeRef.current;
      const playing = ids.length > 0 && !pausedRef.current;

      // blend the tints of everything that is playing
      const target: [number, number, number] = ids.length
        ? (ids
            .map((id) => hexToRgb(SOUND_BY_ID[id].tint))
            .reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], [0, 0, 0])
            .map((v) => v / ids.length) as [number, number, number])
        : [150, 168, 186];
      color = color.map((c, i) => c + (target[i] - c) * 0.03) as [number, number, number];

      let energy = 0;
      if (analyser && playing) {
        if (!data || data.length !== analyser.frequencyBinCount) data = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);
        const bins = data.length;
        for (let i = 0; i < smooth.length; i++) {
          // fold the spectrum so the ring is symmetrical
          const k = i < smooth.length / 2 ? i : smooth.length - 1 - i;
          const idx = Math.min(bins - 1, Math.floor(Math.pow(k / (smooth.length / 2), 1.6) * bins * 0.6) + 1);
          const v = data[idx] / 255;
          smooth[i] += (v - smooth[i]) * 0.12;
          energy += v;
        }
        energy /= smooth.length;
      } else {
        for (let i = 0; i < smooth.length; i++) smooth[i] *= 0.95;
      }
      level += (energy - level) * 0.05;

      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      const base = Math.min(w, h) * 0.28;
      const breath = calm ? 1 : 1 + Math.sin(t * ((Math.PI * 2) / 12)) * 0.06;
      const [r, g, b] = color.map(Math.round);

      // halo
      const halo = ctx.createRadialGradient(cx, cy, base * 0.2, cx, cy, Math.min(w, h) * 0.5);
      halo.addColorStop(0, `rgba(${r},${g},${b},${0.22 + level * 0.5})`);
      halo.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);

      // three soft rings
      for (let ring = 0; ring < 3; ring++) {
        const rr = base * breath * (1 + ring * 0.16);
        ctx.beginPath();
        const n = smooth.length;
        for (let i = 0; i <= n; i++) {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          const wobble = calm ? 0 : Math.sin(a * 3 + t * (0.4 + ring * 0.15)) * 2.2 + Math.sin(a * 5 - t * 0.3) * 1.4;
          const amp = smooth[i % n] * base * (0.32 - ring * 0.08);
          const rad = rr + wobble + amp;
          const x = cx + Math.cos(a) * rad;
          const y = cy + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(${r},${g},${b},${0.55 - ring * 0.16})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        if (ring === 0) {
          const fill = ctx.createRadialGradient(cx - rr * 0.3, cy - rr * 0.35, rr * 0.1, cx, cy, rr * 1.1);
          fill.addColorStop(0, `rgba(${Math.min(255, r + 60)},${Math.min(255, g + 60)},${Math.min(255, b + 60)},0.5)`);
          fill.addColorStop(1, `rgba(${r},${g},${b},0.08)`);
          ctx.fillStyle = fill;
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [getAnalyser, calm]);

  return <canvas ref={ref} className={className} role="img" aria-label={label ?? "Tovush vizualizatori"} />;
}
