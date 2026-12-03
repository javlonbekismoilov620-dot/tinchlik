"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { CATEGORY_NAME, REFLECTIONS, REFLECTION_BY_ID, REFLECTION_CATEGORIES, type Reflection, type ReflectionCategoryId } from "@/content/reflections";
import { Icon } from "@/components/ui/Icon";
import { useSaved } from "@/lib/saved";

type Filter = "all" | "saved" | ReflectionCategoryId;

const ease = [0.22, 1, 0.36, 1] as const;

export function ReflectionReader() {
  const { items, isSaved, toggle } = useSaved();
  const [filter, setFilter] = useState<Filter>("all");
  const [index, setIndex] = useState(0);
  const [note, setNote] = useState("");
  const readerRef = useRef<HTMLElement>(null);

  const pool: Reflection[] = useMemo(() => {
    if (filter === "all") return REFLECTIONS;
    if (filter === "saved") return items.map((i) => REFLECTION_BY_ID[i.id]).filter(Boolean);
    return REFLECTIONS.filter((r) => r.category === filter);
  }, [filter, items]);

  const safeIndex = pool.length ? Math.min(index, pool.length - 1) : 0;
  const current = pool[safeIndex];
  const category = filter !== "all" && filter !== "saved" ? REFLECTION_CATEGORIES.find((c) => c.id === filter) : null;

  const choose = (f: Filter) => {
    setFilter(f);
    setIndex(0);
    setNote("");
  };
  const step = (d: number) => {
    if (!pool.length) return;
    setIndex((safeIndex + d + pool.length) % pool.length);
    setNote("");
  };
  const random = () => {
    if (pool.length < 2) return;
    let n = safeIndex;
    while (n === safeIndex) n = Math.floor(Math.random() * pool.length);
    setIndex(n);
    setNote("");
  };
  const open = (id: string) => {
    const i = pool.findIndex((r) => r.id === id);
    if (i >= 0) setIndex(i);
    setNote("");
    readerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    readerRef.current?.focus({ preventScroll: true });
  };

  const share = async () => {
    if (!current) return;
    const text = `«${current.text}»\n\n— SUKUN`;
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setNote("Nusxa olindi.");
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") setNote("Nusxa olib bo‘lmadi. Matnni belgilab, o‘zing nusxa olishing mumkin.");
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };

  const filters: Array<{ id: Filter; label: string }> = [
    { id: "all", label: "Hammasi" },
    ...REFLECTION_CATEGORIES.map((c) => ({ id: c.id as Filter, label: c.name })),
    { id: "saved", label: items.length ? `Saqlanganlar · ${items.length}` : "Saqlanganlar" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 sm:px-8">
      {/* topics */}
      <nav aria-label="Mavzular" className="-mx-5 sm:mx-0">
        <ul className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-2 sm:flex-wrap sm:px-0">
          {filters.map((f) => (
            <li key={f.id} className="shrink-0">
              <button type="button" className="chip" aria-pressed={filter === f.id} onClick={() => choose(f.id)}>
                {f.id === "saved" && <Icon name={filter === "saved" ? "bookmark-filled" : "bookmark"} size={16} />}
                {f.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* reading room */}
      <section
        ref={readerRef}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        aria-label="O‘qish xonasi"
        aria-roledescription="o‘qish xonasi"
        className="relative mt-12 rounded-[2rem] border border-line px-6 py-14 outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] sm:px-14 sm:py-20"
        style={{ background: "radial-gradient(120% 90% at 50% 0%, var(--surface-strong), transparent 70%)" }}
      >
        <div className="mx-auto max-w-3xl text-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={category?.id ?? filter}
              className="eyebrow"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              {current ? CATEGORY_NAME[current.category] : "Saqlanganlar"}
            </motion.p>
          </AnimatePresence>

          <div className="mt-8 grid min-h-[13rem] place-items-center sm:min-h-[12rem]" aria-live="polite" aria-atomic="true">
            <AnimatePresence mode="wait" initial={false}>
              {current ? (
                <motion.blockquote
                  key={current.id}
                  initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, filter: "blur(8px)" }}
                  transition={{ duration: 0.8, ease }}
                  className="font-display text-[clamp(1.65rem,3.4vw,2.75rem)] leading-[1.22] text-ink text-balance"
                >
                  «{current.text}»
                </motion.blockquote>
              ) : (
                <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-xl text-lg leading-relaxed text-ink-2">
                  Hali hech narsa saqlamading. Ko‘ngilga yaqin fikr yonidagi belgini bos — u shu yerda seni kutib turadi.
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {current && (
            <div className="mt-10 flex flex-col items-center gap-5">
              <div className="flex items-center gap-2">
                <button type="button" className="chip" onClick={() => step(-1)} aria-label="Oldingi fikr">
                  <Icon name="arrow-left" size={16} />
                </button>
                <span className="min-w-[4.5rem] text-center text-sm text-ink-3 tabular-nums" aria-label={`${pool.length} tadan ${safeIndex + 1}-fikr`}>
                  {safeIndex + 1} / {pool.length}
                </span>
                <button type="button" className="chip" onClick={() => step(1)} aria-label="Keyingi fikr">
                  <Icon name="arrow-right" size={16} />
                </button>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" className="chip" onClick={() => toggle(current.id)} aria-pressed={isSaved(current.id)}>
                  <Icon name={isSaved(current.id) ? "bookmark-filled" : "bookmark"} size={16} />
                  {isSaved(current.id) ? "Saqlangan" : "Saqlash"}
                </button>
                {pool.length > 1 && (
                  <button type="button" className="chip" onClick={random}>
                    <Icon name="refresh" size={16} />
                    Tasodifiy
                  </button>
                )}
                <button type="button" className="chip" onClick={share}>
                  <Icon name="share" size={16} />
                  Ulashish
                </button>
              </div>
              <p className="min-h-5 text-sm text-ink-3" role="status">
                {note}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* the full list, as an editorial index */}
      <section aria-labelledby="list-title" className="mt-24">
        <div className="flex flex-col gap-2 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="list-title" className="font-display text-3xl text-ink sm:text-4xl">
              {filter === "all" ? "Barcha fikrlar" : filter === "saved" ? "Saqlanganlar" : category?.name}
            </h2>
            <p className="mt-2 text-ink-2">
              {filter === "saved"
                ? "Saqlanganlar faqat shu qurilmada, brauzeringda turadi."
                : category?.line ?? "Yettita mavzu, bir xil sokin ovoz."}
            </p>
          </div>
          <p className="text-sm text-ink-3">{pool.length} ta fikr</p>
        </div>

        {pool.length === 0 ? (
          <p className="py-12 text-ink-2">Bu ro‘yxat hozircha bo‘sh.</p>
        ) : (
          <ol className="divide-y divide-[var(--line)]">
            {pool.map((r, i) => {
              const saved = isSaved(r.id);
              const active = current?.id === r.id;
              return (
                <li key={r.id} className="group grid grid-cols-[2.5rem_1fr_auto] items-start gap-x-4 py-7 sm:grid-cols-[3.5rem_1fr_auto] sm:gap-x-8">
                  <span className="pt-1 text-sm text-ink-3 tabular-nums" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <button
                      type="button"
                      onClick={() => open(r.id)}
                      className={`text-left font-display text-xl leading-snug transition-colors duration-500 sm:text-2xl ${
                        active ? "text-ink" : "text-ink-2 hover:text-ink"
                      }`}
                    >
                      {r.text}
                    </button>
                    {filter === "all" || filter === "saved" ? <p className="eyebrow mt-3">{CATEGORY_NAME[r.category]}</p> : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggle(r.id)}
                    aria-pressed={saved}
                    aria-label={saved ? "Saqlanganlardan olib tashlash" : "Saqlash"}
                    className={`grid h-10 w-10 place-items-center rounded-full border border-transparent text-ink-3 transition hover:border-line hover:text-ink ${
                      saved ? "text-ink" : "sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                    }`}
                  >
                    <Icon name={saved ? "bookmark-filled" : "bookmark"} size={18} />
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <p className="mt-20 max-w-2xl text-sm leading-relaxed text-ink-3">
        Bu fikrlar Qur’on oyati ham, hadis ham emas — ular SUKUN uchun yozilgan o‘z so‘zlarimiz. Ishonchli manbasi ko‘rsatilgan oyat va
        duolarni{" "}
        <Link href="/qalbga-yaqin" className="text-ink-2 underline underline-offset-4 hover:text-ink">
          «Qalbga yaqin»
        </Link>{" "}
        bo‘limida topasan.
      </p>
    </div>
  );
}
