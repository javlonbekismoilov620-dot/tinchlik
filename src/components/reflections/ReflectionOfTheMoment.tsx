"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { CATEGORY_NAME, REFLECTIONS } from "@/content/reflections";
import { Icon } from "@/components/ui/Icon";
import { useSaved } from "@/lib/saved";

function dayIndex() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now.getTime() - start.getTime()) / 86_400_000);
}

export function ReflectionOfTheMoment() {
  const [index, setIndex] = useState<number | null>(null);
  const { isSaved, toggle } = useSaved();

  useEffect(() => {
    // the reflection of the day, chosen on the visitor's own calendar
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIndex((dayIndex() * 7) % REFLECTIONS.length);
  }, []);

  const r = index === null ? null : REFLECTIONS[index];
  const next = () => setIndex((i) => ((i ?? 0) + 1 + Math.floor(Math.random() * (REFLECTIONS.length - 1))) % REFLECTIONS.length);

  return (
    <figure className="relative mx-auto max-w-4xl text-center" aria-live="polite">
      <div className="min-h-[12rem] sm:min-h-[10rem]">
        <AnimatePresence mode="wait">
          {r && (
            <motion.blockquote
              key={r.id}
              initial={{ opacity: 0, y: 12, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(8px)" }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[clamp(1.7rem,3.6vw,2.9rem)] leading-[1.18] text-ink"
            >
              «{r.text}»
            </motion.blockquote>
          )}
        </AnimatePresence>
      </div>
      {r && (
        <figcaption className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm text-ink-3">
          <span className="eyebrow">{CATEGORY_NAME[r.category]}</span>
          <span aria-hidden="true">·</span>
          <button type="button" onClick={next} className="chip">
            <Icon name="refresh" size={16} />
            Boshqasi
          </button>
          <button type="button" onClick={() => toggle(r.id)} className="chip" aria-pressed={isSaved(r.id)}>
            <Icon name={isSaved(r.id) ? "bookmark-filled" : "bookmark"} size={16} />
            {isSaved(r.id) ? "Saqlangan" : "Saqlash"}
          </button>
        </figcaption>
      )}
    </figure>
  );
}
