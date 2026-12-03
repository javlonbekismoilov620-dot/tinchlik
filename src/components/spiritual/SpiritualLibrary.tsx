"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { SPIRITUAL_REFLECTIONS, SPIRITUAL_TEXTS, THEME_NAME, type SpiritualKind, type SpiritualText } from "@/content/spiritual";
import { Icon } from "@/components/ui/Icon";
import { useSaved } from "@/lib/saved";

type Tab = SpiritualKind | "mulohaza";
type Theme = SpiritualText["theme"];

const TABS: Array<{ id: Tab; label: string; lead: string }> = [
  {
    id: "oyat",
    label: "Oyatlar",
    lead: "Qur’oni karimdan qalbga taskin beruvchi oyatlar. O‘zbekcha matn — ma’no tarjimasi, Qur’onning o‘zi emas.",
  },
  {
    id: "duo",
    label: "Duolar",
    lead: "Qur’ondagi va Payg‘ambarimiz ﷺ dan sahih rivoyat qilingan duolar. Har birining manbasi ko‘rsatilgan.",
  },
  {
    id: "hadis",
    label: "Hadislar",
    lead: "Sabr va shukr haqida ishonchli to‘plamlardan olingan hadislar, manbasi bilan.",
  },
  {
    id: "mulohaza",
    label: "Mulohazalar",
    lead: "Bular SUKUN mualliflarining o‘z fikrlari. Ular oyat ham, hadis ham emas.",
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

/** Saved ids for this section are prefixed so they never collide with reflections. */
export const spiritualSaveId = (id: string) => `ruh:${id}`;

export function SpiritualLibrary() {
  const [tab, setTab] = useState<Tab>("oyat");
  const [theme, setTheme] = useState<Theme | "all">("all");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const texts = useMemo(
    () => SPIRITUAL_TEXTS.filter((t) => t.kind === tab && (theme === "all" || t.theme === theme)),
    [tab, theme],
  );
  const themesInTab = useMemo(() => {
    if (tab === "mulohaza") return [];
    const set = new Set(SPIRITUAL_TEXTS.filter((t) => t.kind === tab).map((t) => t.theme));
    return (Object.keys(THEME_NAME) as Theme[]).filter((t) => set.has(t));
  }, [tab]);

  const select = (t: Tab) => {
    setTab(t);
    setTheme("all");
  };

  // arrow keys move between tabs (WAI-ARIA tabs pattern)
  const onTabKey = (e: KeyboardEvent, i: number) => {
    const last = TABS.length - 1;
    let next = -1;
    if (e.key === "ArrowRight") next = i === last ? 0 : i + 1;
    if (e.key === "ArrowLeft") next = i === 0 ? last : i - 1;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = last;
    if (next < 0) return;
    e.preventDefault();
    select(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  const active = TABS.find((t) => t.id === tab)!;

  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 sm:px-8">
      <div role="tablist" aria-label="Bo‘limlar" className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto border-b border-line px-5 sm:mx-0 sm:px-0">
        {TABS.map((t, i) => {
          const selected = t.id === tab;
          return (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`panel-${t.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(t.id)}
              onKeyDown={(e) => onTabKey(e, i)}
              className={`relative shrink-0 px-4 pt-2 pb-4 text-[0.95rem] transition-colors duration-500 ${selected ? "text-ink" : "text-ink-3 hover:text-ink"}`}
            >
              {t.label}
              {selected && <motion.span layoutId="ruh-tab" className="absolute inset-x-3 -bottom-px h-px bg-[var(--ink)]" transition={{ duration: 0.6, ease }} />}
            </button>
          );
        })}
      </div>

      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0} className="outline-none">
        <div className="flex flex-col gap-6 pt-10 pb-4 md:flex-row md:items-end md:justify-between">
          <p className="max-w-xl text-ink-2">{active.lead}</p>
          {themesInTab.length > 1 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Mavzu bo‘yicha">
              <button type="button" className="chip min-h-9 text-sm" aria-pressed={theme === "all"} onClick={() => setTheme("all")}>
                Barchasi
              </button>
              {themesInTab.map((t) => (
                <button key={t} type="button" className="chip min-h-9 text-sm" aria-pressed={theme === t} onClick={() => setTheme(t)}>
                  {THEME_NAME[t]}
                </button>
              ))}
            </div>
          )}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${tab}-${theme}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.55, ease }}
          >
            {tab === "mulohaza" ? (
              <ul className="divide-y divide-[var(--line)]">
                {SPIRITUAL_REFLECTIONS.map((r) => (
                  <li key={r.id} className="grid gap-4 py-12 md:grid-cols-[14rem_1fr] md:gap-12">
                    <div>
                      <h3 className="font-display text-2xl text-ink">{r.title}</h3>
                      <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-xs text-ink-3">
                        <Icon name="leaf" size={14} />
                        SUKUN mulohazasi
                      </p>
                    </div>
                    <p className="font-display text-[clamp(1.35rem,2.4vw,1.9rem)] leading-snug text-ink-2">{r.text}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="divide-y divide-[var(--line)]">
                {texts.map((t) => (
                  <SpiritualItem key={t.id} text={t} />
                ))}
              </ul>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function SpiritualItem({ text: t }: { text: SpiritualText }) {
  const { isSaved, toggle } = useSaved();
  const [copied, setCopied] = useState(false);
  const saveId = spiritualSaveId(t.id);
  const saved = isSaved(saveId);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${t.arabic}\n\n${t.meaning}\n\n— ${t.source}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <li className="py-14 md:py-20">
      <article aria-labelledby={`src-${t.id}`} className="grid gap-10 md:grid-cols-[1fr_1fr] md:gap-16">
        <p lang="ar" dir="rtl" className="arabic text-right text-[clamp(1.7rem,3.2vw,2.5rem)] text-ink md:order-2">
          {t.arabic}
        </p>
        <div className="md:order-1">
          {t.transliteration && (
            <p className="text-sm leading-relaxed text-ink-3">
              <span className="sr-only">O‘qilishi: </span>
              <span className="italic">{t.transliteration}</span>
            </p>
          )}
          <p className={`font-display text-[clamp(1.3rem,2.2vw,1.7rem)] leading-snug text-ink ${t.transliteration ? "mt-5" : ""}`}>
            {t.meaning}
          </p>
          <p id={`src-${t.id}`} className="mt-6 flex items-start gap-2 text-sm text-ink-2">
            <span aria-hidden="true" className="mt-[0.55em] h-px w-6 shrink-0 bg-[var(--line-strong)]" />
            <span>
              <span className="sr-only">Manba: </span>
              {t.source}
            </span>
          </p>
          {t.note && <p className="mt-2 pl-8 text-sm leading-relaxed text-ink-3">{t.note}</p>}
          <div className="mt-6 flex flex-wrap items-center gap-2 pl-8">
            <span className="eyebrow mr-2">{THEME_NAME[t.theme]}</span>
            <button type="button" className="chip min-h-9 text-sm" aria-pressed={saved} onClick={() => toggle(saveId)}>
              <Icon name={saved ? "bookmark-filled" : "bookmark"} size={15} />
              {saved ? "Saqlangan" : "Saqlash"}
            </button>
            <button type="button" className="chip min-h-9 text-sm" onClick={copy}>
              <Icon name={copied ? "check" : "download"} size={15} />
              {copied ? "Nusxa olindi" : "Nusxa olish"}
            </button>
          </div>
        </div>
      </article>
    </li>
  );
}
