"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";
import { Icon } from "@/components/ui/Icon";
import { CATEGORY_NAME, REFLECTION_BY_ID } from "@/content/reflections";
import { SPIRITUAL_REFLECTIONS, SPIRITUAL_TEXTS } from "@/content/spiritual";
import { useSaved } from "@/lib/saved";
import { ConfirmAction, ease } from "./parts";

const KIND_LABEL = { oyat: "Oyat", duo: "Duo", hadis: "Hadis" } as const;

const SPIRITUAL = new Map<string, { label: string; text: string; source: string }>([
  ...SPIRITUAL_TEXTS.map((t) => [`ruh:${t.id}`, { label: KIND_LABEL[t.kind], text: t.meaning, source: t.source }] as const),
  ...SPIRITUAL_REFLECTIONS.map((r) => [`ruh:${r.id}`, { label: "SUKUN mulohazasi", text: r.text, source: r.title }] as const),
]);

type Row = { id: string; label: string; text: string; source?: string; href: string };

/** Reflections and spiritual texts saved elsewhere on the site, gathered in one quiet list. */
export function SavedList() {
  const { items, remove, clear } = useSaved();

  const rows = useMemo(() => {
    const out: Row[] = [];
    for (const { id } of items) {
      const reflection = REFLECTION_BY_ID[id];
      if (reflection) {
        out.push({ id, label: CATEGORY_NAME[reflection.category], text: reflection.text, href: "/taskin" });
        continue;
      }
      const spiritual = SPIRITUAL.get(id);
      if (spiritual) out.push({ id, ...spiritual, href: "/qalbga-yaqin" });
    }
    return out;
  }, [items]);

  if (rows.length === 0) {
    return (
      <div className="max-w-xl py-16">
        <p className="font-display text-[clamp(1.6rem,3vw,2.2rem)] leading-snug text-ink">Hali hech narsa saqlamading.</p>
        <p className="mt-4 text-ink-2">
          «Taskin» va «Qalbga yaqin» sahifalarida ko‘ngilga yaqin fikr yoki duoni{" "}
          <Icon name="bookmark" size={15} className="inline align-[-2px]" /> belgisi bilan saqlasang, ular shu yerda jamlanadi.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/taskin" className="btn btn-ghost">
            Taskin
          </Link>
          <Link href="/qalbga-yaqin" className="btn btn-ghost">
            Qalbga yaqin
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
        <p className="max-w-xl text-sm text-ink-3">
          Saqlanganlar ro‘yxati shu qurilmada turadi. Unda faqat SUKUN’dagi umumiy matnlar bor, shuning uchun u parol bilan shifrlanmaydi.
        </p>
        <ConfirmAction
          label="Ro‘yxatni tozalash"
          question="Barcha saqlanganlar olib tashlansinmi?"
          confirmLabel="Ha, tozalash"
          className="btn btn-quiet px-0 text-sm sm:px-3"
          onConfirm={clear}
        />
      </div>
      <ul className="divide-y divide-[var(--line)]">
        <AnimatePresence initial={false}>
          {rows.map((r) => (
            <motion.li
              key={r.id}
              layout="position"
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.5, ease }}
              className="overflow-hidden"
            >
              <div className="grid gap-4 py-9 md:grid-cols-[10rem_minmax(0,1fr)_auto] md:gap-10">
                <p className="eyebrow pt-1.5">{r.label}</p>
                <div>
                  <p className="font-display text-[1.3rem] leading-[1.6] text-ink">{r.text}</p>
                  {r.source && <p className="mt-3 text-sm text-ink-3">{r.source}</p>}
                  <Link href={r.href} className="link-underline mt-4 inline-block text-sm text-ink-2">
                    {r.href === "/qalbga-yaqin" ? "Asl matni bilan o‘qish" : "«Taskin»da o‘qish"}
                  </Link>
                </div>
                <div>
                  <button type="button" className="btn btn-quiet min-h-9 px-0 text-sm md:px-3" onClick={() => remove(r.id)}>
                    <Icon name="close" size={14} />
                    Olib tashlash
                  </button>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
