"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { BREATH_CYCLE, BREATH_PHASES, DURATIONS, ENVIRONMENTS, ENV_BY_ID, type EnvironmentId } from "@/content/environments";
import { ForestScene, MountainScene, RainyWindowScene, SeaScene, StarryNightScene } from "@/components/scene/Environments";
import { Icon } from "@/components/ui/Icon";
import { useCalmMotion, useTheme } from "@/lib/preferences";
import { useSound } from "@/lib/sound/SoundProvider";
import { KEYS, readJSON, writeJSON } from "@/lib/storage";

const SCENES: Record<EnvironmentId, ComponentType> = {
  toglar: MountainScene,
  ormon: ForestScene,
  dengiz: SeaScene,
  yomgir: RainyWindowScene,
  yulduzli: StarryNightScene,
};

const ease = [0.22, 1, 0.36, 1] as const;

type Status = "idle" | "running" | "done" | "stopped";

function fmt(sec: number) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function BreathingExperience() {
  const [theme] = useTheme();
  const calm = useCalmMotion();
  const sound = useSound();
  const [status, setStatus] = useState<Status>("idle");
  const [minutes, setMinutes] = useState<(typeof DURATIONS)[number]>(3);
  const [env, setEnv] = useState<EnvironmentId>("toglar");
  const [elapsed, setElapsed] = useState(0);
  const [cues, setCues] = useState(false);
  const [ready, setReady] = useState(false);
  const startedAt = useRef(0);
  const lastPhase = useRef(-1);
  // after stopping, focus returns to "Boshlash" once it has animated back in
  const focusStartNext = useRef(false);
  const startButtonRef = useCallback((el: HTMLButtonElement | null) => {
    if (el && focusStartNext.current) {
      focusStartNext.current = false;
      el.focus();
    }
  }, []);

  // remember the visitor's choices on this device
  useEffect(() => {
    const saved = readJSON<{ minutes?: number; cues?: boolean }>(KEYS.breathing, {});
    const savedEnv = readJSON<string | null>(KEYS.environment, null);
    /* eslint-disable react-hooks/set-state-in-effect -- restore preferences after hydration */
    if (saved.minutes && (DURATIONS as readonly number[]).includes(saved.minutes)) setMinutes(saved.minutes as 1 | 3 | 5);
    if (typeof saved.cues === "boolean") setCues(saved.cues);
    if (savedEnv && savedEnv in ENV_BY_ID) setEnv(savedEnv as EnvironmentId);
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const chooseMinutes = (m: (typeof DURATIONS)[number]) => {
    setMinutes(m);
    writeJSON(KEYS.breathing, { minutes: m, cues });
  };
  const toggleCues = () => {
    const next = !cues;
    setCues(next);
    writeJSON(KEYS.breathing, { minutes, cues: next });
  };

  const cycles = Math.round((minutes * 60) / BREATH_CYCLE);
  const total = cycles * BREATH_CYCLE;

  const within = elapsed % BREATH_CYCLE;
  let phaseIndex = 0;
  let acc = 0;
  for (let i = 0; i < BREATH_PHASES.length; i++) {
    if (within < acc + BREATH_PHASES[i].seconds) {
      phaseIndex = i;
      break;
    }
    acc += BREATH_PHASES[i].seconds;
  }
  const phase = BREATH_PHASES[phaseIndex];
  const phaseLeft = acc + phase.seconds - within;

  // the clock
  useEffect(() => {
    if (status !== "running") return;
    startedAt.current = performance.now();
    lastPhase.current = -1;
    const t = setInterval(() => {
      const e = (performance.now() - startedAt.current) / 1000;
      if (e >= total) {
        setElapsed(total);
        setStatus("done");
        return;
      }
      setElapsed(e);
    }, 100);
    return () => clearInterval(t);
  }, [status, total]);

  // optional soft bell at the start of each inhale and exhale
  const phaseKey = status === "running" ? `${Math.floor(elapsed / BREATH_CYCLE)}-${phaseIndex}` : "";
  useEffect(() => {
    if (!phaseKey || !cues) return;
    if (phase.key === "in") sound.bell(528);
    if (phase.key === "out") sound.bell(396);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phaseKey]);

  const focusStopNext = useRef(false);
  const stopButtonRef = useCallback((el: HTMLButtonElement | null) => {
    if (el && focusStopNext.current) {
      focusStopNext.current = false;
      el.focus();
    }
  }, []);

  const start = useCallback(() => {
    focusStopNext.current = true;
    setElapsed(0);
    setStatus("running");
  }, []);

  const stop = useCallback(() => {
    focusStartNext.current = true;
    setStatus("stopped");
    setElapsed(0);
  }, []);

  // while breathing, the site chrome steps back
  useEffect(() => {
    if (status !== "running") return;
    const root = document.documentElement;
    root.dataset.immersive = "";
    return () => {
      delete root.dataset.immersive;
    };
  }, [status]);

  useEffect(() => {
    if (status !== "running") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") stop();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [status, stop]);

  // ambience follows the chosen environment
  const mix = useMemo(() => ENV_BY_ID[env].ambience[theme === "dark" ? "night" : "morning"], [env, theme]);
  const ambienceOn = mix.length > 0 && mix.every((id) => sound.active.includes(id)) && !sound.paused;
  const toggleAmbience = () => {
    if (ambienceOn) sound.stopAll();
    else sound.setMix([...mix]);
  };
  const chooseEnv = (id: EnvironmentId) => {
    setEnv(id);
    writeJSON(KEYS.environment, id);
    if (ambienceOn) sound.setMix([...ENV_BY_ID[id].ambience[theme === "dark" ? "night" : "morning"]]);
  };

  const Scene = SCENES[env];
  const running = status === "running";
  const orbScale = !running ? 0.78 : phase.key === "out" ? 0.6 : 1;
  const progress = total ? elapsed / total : 0;
  const R = 47;
  const C = 2 * Math.PI * R;

  return (
    <section aria-labelledby="calm-title" className="relative h-[100svh] min-h-[680px] overflow-hidden">
      {/* environment */}
      <AnimatePresence>
        {ready && (
        <motion.div
          key={env}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: calm ? 1 : 1.04, filter: "blur(10px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, filter: "blur(10px)" }}
          transition={{ duration: 1.8, ease }}
        >
          <Scene />
        </motion.div>
        )}
      </AnimatePresence>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--bg)_55%,transparent),transparent_22%,transparent_58%,color-mix(in_oklab,var(--bg)_82%,transparent))]" />

      <div className="relative z-10 flex h-full flex-col items-center px-5 pt-24 pb-5 sm:px-8">
        {/* heading */}
        <div className="h-[5.5rem] text-center sm:h-24">
          <AnimatePresence mode="wait">
            {!running && (
              <motion.div key="head" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.9, ease }}>
                <h1 id="calm-title" className="font-display text-[clamp(2rem,4.4vw,3.4rem)] text-ink">
                  Bir lahza o‘zing uchun
                </h1>
                <p className="mt-2 text-sm text-ink-2 sm:text-base">Qulay o‘tir. Yelkalaringni bo‘shat. Tayyor bo‘lsang, boshlaymiz.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* the orb */}
        <div className="relative my-auto grid aspect-square w-[min(70vw,40vh,22rem)] place-items-center">
          <svg viewBox="0 0 100 100" className="absolute inset-[-8%] h-[116%] w-[116%] -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r={R} fill="none" stroke="var(--line-strong)" strokeWidth="0.4" />
            <circle
              cx="50"
              cy="50"
              r={R}
              fill="none"
              stroke="var(--ink)"
              strokeOpacity="0.7"
              strokeWidth="0.6"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - progress)}
              style={{ transition: "stroke-dashoffset 120ms linear" }}
            />
          </svg>
          {/* halo */}
          <motion.div
            aria-hidden="true"
            className="absolute inset-[-14%] rounded-full"
            animate={{ scale: orbScale * 1.05, opacity: !running ? 0.55 : phase.key === "out" ? 0.35 : 0.85 }}
            transition={{ duration: running ? phase.seconds : 1.6, ease: [0.45, 0, 0.55, 1] }}
            style={{ background: "radial-gradient(closest-side, var(--orb-halo), transparent)" }}
          />
          {/* body */}
          <motion.div
            aria-hidden="true"
            className="absolute inset-[6%] rounded-full"
            animate={{
              scale: orbScale,
              opacity: !running ? 0.92 : phase.key === "out" ? 0.78 : 1,
            }}
            transition={{ duration: running ? phase.seconds : 1.6, ease: [0.45, 0, 0.55, 1] }}
            style={{
              background:
                "radial-gradient(closest-side at 50% 46%, var(--orb-core) 0%, var(--orb-mid) 52%, var(--orb-edge) 86%, transparent 100%)",
            }}
          />
          <div className="relative text-center" aria-live="polite" aria-atomic="true">
            {running ? (
              <>
                <p className="font-display text-[clamp(1.5rem,3.2vw,2.2rem)] leading-tight text-[#11161d]">{phase.label}</p>
                <p className="mt-1 text-sm text-[#11161d]/70 tabular-nums" aria-hidden="true">
                  {Math.ceil(phaseLeft)}
                </p>
              </>
            ) : status === "done" ? (
              <p className="font-display max-w-[12rem] text-xl leading-snug text-[#11161d]">Rahmat.</p>
            ) : (
              <p className="text-sm leading-relaxed text-[#11161d]/75">
                <span className="block">4 — nafas ol</span>
                <span className="block">2 — ushlab tur</span>
                <span className="block">6 — chiqar</span>
              </p>
            )}
          </div>
        </div>

        {/* controls */}
        <div className="w-full max-w-[56rem]">
          <AnimatePresence mode="wait">
            {status === "done" ? (
              <motion.div key="done" className="mb-5 text-center" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 1, ease }}>
                <p className="font-display text-2xl text-ink sm:text-3xl" role="status">
                  Shu bir necha daqiqa faqat sen uchun edi.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button type="button" className="btn btn-primary" onClick={start}>
                    Yana bir bor
                  </button>
                  <Link href="/kundalik?yoz=lahza" className="btn btn-ghost">
                    Kundalikka yozish
                  </Link>
                  <button type="button" className="btn btn-quiet" onClick={() => setStatus("idle")}>
                    Shu yerda qolish
                  </button>
                </div>
              </motion.div>
            ) : running ? (
              <motion.div key="running" className="mb-5 flex items-center justify-center gap-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <span className="text-sm text-ink-2 tabular-nums" aria-label={`Qolgan vaqt ${fmt(total - elapsed)}`}>
                  {fmt(total - elapsed)}
                </span>
                <button ref={stopButtonRef} type="button" className="btn btn-ghost bg-[color-mix(in_oklab,var(--bg)_45%,transparent)] backdrop-blur-md" onClick={stop}>
                  <Icon name="stop" size={16} />
                  To‘xtatish
                </button>
              </motion.div>
            ) : (
              <motion.div key="idle" className="mb-5 flex flex-col items-center gap-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {status === "stopped" && (
                  <p className="text-sm text-ink-2" role="status">
                    Mashq to‘xtatildi. Istalgan payt qaytishing mumkin.
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-center gap-2" role="radiogroup" aria-label="Mashq davomiyligi">
                  {DURATIONS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      role="radio"
                      aria-checked={minutes === m}
                      onClick={() => chooseMinutes(m)}
                      className="chip bg-[color-mix(in_oklab,var(--bg)_40%,transparent)] backdrop-blur-md"
                    >
                      {m} daqiqa
                    </button>
                  ))}
                  <button ref={startButtonRef} type="button" className="btn btn-primary ml-1" onClick={start}>
                    Boshlash
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div
            className={`rounded-[1.6rem] border border-line bg-[color-mix(in_oklab,var(--bg)_62%,transparent)] p-2 backdrop-blur-xl transition-opacity duration-1000 ${
              running ? "opacity-40 hover:opacity-100 focus-within:opacity-100" : ""
            }`}
          >
            <div className="flex items-center justify-between gap-2 px-3 pt-1 pb-2 text-xs text-ink-2">
              <span className="eyebrow !tracking-[0.18em]">Manzara</span>
              <div className="flex items-center gap-1">
                {sound.supported && (
                  <button type="button" role="switch" aria-checked={ambienceOn} onClick={toggleAmbience} className="chip min-h-9 border-transparent px-3 text-xs">
                    <Icon name={ambienceOn ? "volume" : "volume-off"} size={16} />
                    Atrof ovozi
                  </button>
                )}
                {sound.supported && (
                  <button type="button" role="switch" aria-checked={cues} onClick={toggleCues} className="chip min-h-9 border-transparent px-3 text-xs">
                    Qo‘ng‘iroqcha
                  </button>
                )}
              </div>
            </div>
            <ul className="no-scrollbar flex snap-x gap-1 overflow-x-auto lg:justify-between" aria-label="Manzarani tanlash">
              {ENVIRONMENTS.map((e) => (
                <li key={e.id} className="snap-start">
                  <button
                    type="button"
                    aria-pressed={env === e.id}
                    onClick={() => chooseEnv(e.id)}
                    title={e.line}
                    className={`flex min-w-[9.5rem] items-center gap-3 rounded-[1.1rem] px-3 py-2.5 text-left transition-colors duration-500 sm:min-w-0 ${
                      env === e.id ? "bg-surface-strong text-ink" : "text-ink-2 hover:text-ink"
                    }`}
                  >
                    <span className="h-8 w-8 shrink-0 rounded-full border border-line" style={{ background: e.swatch }} />
                    <span className="text-sm leading-tight whitespace-nowrap">{e.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
