"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { MountainLake } from "@/components/scene/MountainLake";
import { Icon } from "@/components/ui/Icon";
import { useCalmMotion, useTheme } from "@/lib/preferences";
import { useSound } from "@/lib/sound/SoundProvider";

const HEADLINE = ["Ba’zan", "shunchaki", "tinchlik", "kerak."];
const ease = [0.22, 1, 0.36, 1] as const;

type Mode = "hero" | "stay" | "leaving";

export function HomeHero() {
  const router = useRouter();
  const calm = useCalmMotion();
  const [theme] = useTheme();
  const sound = useSound();
  const [mode, setMode] = useState<Mode>("hero");
  const [idle, setIdle] = useState(false);
  const [whisper, setWhisper] = useState(false);
  const stayButton = useRef<HTMLButtonElement>(null);
  const returnButton = useRef<HTMLButtonElement>(null);

  const { scrollY } = useScroll();
  const sceneY = useTransform(scrollY, [0, 900], [0, calm ? 0 : 260]);
  const contentY = useTransform(scrollY, [0, 500], [0, calm ? 0 : -70]);
  const contentOpacity = useTransform(scrollY, [0, 420], [1, 0]);

  useEffect(() => {
    router.prefetch("/tinchlanish");
    // when this route becomes visible again (back navigation), lift the veil
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode((m) => (m === "leaving" ? "hero" : m));
  }, [router]);

  // immersive "just stay" mode
  useEffect(() => {
    if (mode !== "stay") return;
    const root = document.documentElement;
    root.dataset.immersive = "true";
    document.body.style.overflow = "hidden";
    window.scrollTo({ top: 0 });
    const showWhisper = setTimeout(() => setWhisper(true), 1400);
    const hideWhisper = setTimeout(() => setWhisper(false), 9000);
    let idleTimer = setTimeout(() => setIdle(true), 4200);
    const wake = () => {
      setIdle(false);
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => setIdle(true), 4200);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMode("hero");
      else wake();
    };
    window.addEventListener("pointermove", wake);
    window.addEventListener("pointerdown", wake);
    window.addEventListener("keydown", onKey);
    requestAnimationFrame(() => returnButton.current?.focus({ preventScroll: true }));
    return () => {
      delete root.dataset.immersive;
      document.body.style.overflow = "";
      clearTimeout(showWhisper);
      clearTimeout(hideWhisper);
      clearTimeout(idleTimer);
      setIdle(false);
      setWhisper(false);
      window.removeEventListener("pointermove", wake);
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", onKey);
    };
  }, [mode]);

  const leaveStay = useCallback(() => {
    setMode("hero");
    requestAnimationFrame(() => stayButton.current?.focus({ preventScroll: true }));
  }, []);

  const begin = useCallback(() => {
    if (calm) {
      router.push("/tinchlanish");
      return;
    }
    setMode("leaving");
    setTimeout(() => router.push("/tinchlanish"), 950);
  }, [calm, router]);

  const ambience = theme === "dark" ? (["shamol", "tun"] as const) : (["shamol", "qushlar"] as const);
  const ambienceOn = ambience.every((id) => sound.active.includes(id)) && !sound.paused;
  const toggleAmbience = () => {
    if (ambienceOn) sound.stopAll();
    else sound.setMix([...ambience]);
  };

  return (
    <section aria-labelledby="hero-title" className="relative h-[100svh] min-h-[600px] overflow-hidden">
      <motion.div className="absolute inset-0" style={{ y: sceneY }}>
        <MountainLake />
      </motion.div>

      <AnimatePresence>
        {mode !== "stay" && (
          <motion.div
            key="hero-copy"
            className="relative z-10 flex h-full flex-col items-center justify-center px-6 pb-[8vh] text-center"
            style={{ y: contentY, opacity: contentOpacity }}
            exit={{ opacity: 0, filter: "blur(10px)", transition: { duration: 1.1, ease } }}
          >
            <motion.p
              className="eyebrow mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.6, delay: 0.2, ease }}
            >
              Sukun — sokinlik
            </motion.p>
            <h1 id="hero-title" className="font-display text-display max-w-[14ch] text-ink">
              {HEADLINE.map((word, i) => (
                <motion.span
                  key={word}
                  className="inline-block whitespace-pre"
                  initial={{ opacity: 0, y: 26, filter: "blur(12px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 1.6, delay: 0.35 + i * 0.16, ease }}
                >
                  {word}
                  {i < HEADLINE.length - 1 ? " " : ""}
                </motion.span>
              ))}
            </h1>
            <motion.p
              className="mt-8 max-w-[40ch] text-lg leading-relaxed text-ink-2 sm:text-xl"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.4, delay: 1.15, ease }}
            >
              Shoshilma. <span className="sm:block">Bu yerda hech narsani isbotlashing shart emas.</span>
            </motion.p>
            <motion.div
              className="mt-11 flex flex-col items-center gap-3 sm:flex-row sm:gap-4"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.4, delay: 1.45, ease }}
            >
              <button type="button" onClick={begin} className="btn btn-primary min-w-[14rem]">
                Bir oz tinchlanish
              </button>
              <button
                ref={stayButton}
                type="button"
                onClick={() => setMode("stay")}
                className="btn btn-ghost min-w-[14rem] backdrop-blur-[2px]"
              >
                Shunchaki qolish
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {mode === "hero" && (
        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex items-end justify-between px-6 sm:px-10"
          style={{ opacity: contentOpacity }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.4, delay: 2.2 }}
        >
          <p className="hidden text-xs tracking-[0.2em] text-ink-3 uppercase sm:block">
            Tog‘lar bag‘rida · {theme === "dark" ? "tun" : "tong"}
          </p>
          <div className="mx-auto flex flex-col items-center gap-3 sm:mx-0">
            <span className="text-[0.7rem] tracking-[0.24em] text-ink-3 uppercase">Pastga</span>
            <span className="block h-10 w-px overflow-hidden bg-line">
              <span className="block h-full w-full bg-ink-2 [animation:scroll-cue_2.8s_var(--ease-calm)_infinite]" />
            </span>
          </div>
          <span className="hidden w-[10rem] sm:block" />
        </motion.div>
      )}

      {/* "just stay": nothing asked of you */}
      <AnimatePresence>
        {mode === "stay" && (
          <motion.div
            key="stay"
            className="absolute inset-0 z-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease }}
            style={{ cursor: idle ? "none" : "auto" }}
          >
            <AnimatePresence>
              {whisper && (
                <motion.p
                  role="status"
                  className="font-display absolute inset-x-6 top-[38%] text-center text-[clamp(1.5rem,3.4vw,2.4rem)] text-ink"
                  initial={{ opacity: 0, filter: "blur(10px)" }}
                  animate={{ opacity: 0.92, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: "blur(10px)" }}
                  transition={{ duration: 2.4, ease }}
                >
                  Shu yerda qolaver. Hech qayerga shoshilmaysan.
                </motion.p>
              )}
            </AnimatePresence>
            <motion.div
              className="absolute inset-x-0 bottom-8 flex justify-center px-4"
              animate={{ opacity: idle ? 0 : 1, y: idle ? 10 : 0 }}
              transition={{ duration: 1.2, ease }}
            >
              <div className="flex items-center gap-1 rounded-full border border-line bg-[color-mix(in_oklab,var(--bg)_70%,transparent)] p-1.5 backdrop-blur-md">
                {sound.supported && (
                  <button
                    type="button"
                    onClick={toggleAmbience}
                    aria-pressed={ambienceOn}
                    className="btn btn-quiet min-h-10 gap-2 rounded-full px-4 text-sm"
                  >
                    <Icon name={ambienceOn ? "volume" : "volume-off"} size={18} />
                    {ambienceOn ? "Tabiat ovozini o‘chirish" : "Tabiat ovozini yoqish"}
                  </button>
                )}
                <button ref={returnButton} type="button" onClick={leaveStay} className="btn btn-quiet min-h-10 rounded-full px-4 text-sm">
                  Qaytish
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* a soft veil of mist carries you into the calming experience */}
      <AnimatePresence>
        {mode === "leaving" && (
          <motion.div
            key="veil"
            aria-hidden="true"
            className="fixed inset-0 z-[60]"
            initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
            animate={{ opacity: 1, backdropFilter: "blur(14px)" }}
            transition={{ duration: 0.95, ease }}
            style={{ background: "radial-gradient(120% 90% at 50% 60%, color-mix(in oklab, var(--veil) 70%, transparent), var(--veil))" }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
