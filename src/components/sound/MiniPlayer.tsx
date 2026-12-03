"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SOUND_BY_ID } from "@/content/sounds";
import { Icon } from "@/components/ui/Icon";
import { useSound } from "@/lib/sound/SoundProvider";

/** A small floating pill that keeps playing sounds within reach on every page. */
export function MiniPlayer() {
  const { active, paused, pause, resume, stopAll } = useSound();
  const pathname = usePathname();
  const show = active.length > 0 && !["/tovushlar", "/tinchlanish", "/kongildosh"].includes(pathname);
  const label = active.map((id) => SOUND_BY_ID[id].name).join(", ");

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="region"
          aria-label="Ijro etilayotgan tovushlar"
          data-mini-player
          className="site-chrome fixed bottom-5 left-1/2 z-40 w-[min(92vw,26rem)] -translate-x-1/2"
          initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: 24, filter: "blur(6px)" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-center gap-2 rounded-full border border-line bg-[color-mix(in_oklab,var(--bg)_88%,transparent)] py-1.5 pr-1.5 pl-2 shadow-[var(--shadow)] backdrop-blur-md">
            <button
              type="button"
              onClick={paused ? resume : pause}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-btn text-btn-ink"
              aria-label={paused ? "Davom ettirish" : "Pauza"}
            >
              <Icon name={paused ? "play" : "pause"} size={18} />
            </button>
            <Link href="/tovushlar" className="min-w-0 flex-1 px-2">
              <span className="block truncate text-sm text-ink">{label}</span>
              <span className="block text-xs text-ink-3">{paused ? "Pauzada" : "Ijro etilmoqda"} · Tovushlar</span>
            </Link>
            <button
              type="button"
              onClick={stopAll}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink-2 hover:text-ink"
              aria-label="Barcha tovushlarni o‘chirish"
            >
              <Icon name="close" size={18} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
