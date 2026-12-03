"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import {
  KINDS,
  KIND_NAME,
  MAX_ENTRY_CHARS,
  MOODS,
  MOOD_BY_ID,
  formatDay,
  formatMonth,
  formatTime,
  matchesQuery,
  monthKey,
  type EntryKind,
  type JournalEntry,
  type MoodId,
} from "@/lib/journal/model";
import type { Journal } from "@/lib/journal/useJournal";
import { ConfirmAction, MoodDot, MoodPicker, ease, useAutoGrow } from "./parts";

const LONG = 700;

export function EntryList({ journal, onWrite }: { journal: Journal; onWrite: () => void }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<EntryKind | "all">("all");
  const [mood, setMood] = useState<MoodId | "all">("all");
  const [announce, setAnnounce] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(
    () => journal.entries.filter((e) => (kind === "all" || e.kind === kind) && (mood === "all" || e.mood === mood) && matchesQuery(e, query)),
    [journal.entries, kind, mood, query],
  );

  const groups = useMemo(() => {
    const out: Array<{ key: string; label: string; items: JournalEntry[] }> = [];
    for (const e of filtered) {
      const key = monthKey(e.createdAt);
      const last = out[out.length - 1];
      if (last?.key === key) last.items.push(e);
      else out.push({ key, label: formatMonth(e.createdAt), items: [e] });
    }
    return out;
  }, [filtered]);

  if (journal.entries.length === 0) {
    return (
      <div className="max-w-xl py-16">
        <p className="font-display text-[clamp(1.6rem,3vw,2.2rem)] leading-snug text-ink">Hali hech narsa yozmading.</p>
        <p className="mt-4 text-ink-2">Birinchi sahifa bitta jumladan boshlanishi mumkin. Shoshilish shart emas.</p>
        <button type="button" className="btn btn-ghost mt-8" onClick={onWrite}>
          <Icon name="plus" size={16} />
          Birinchi sahifani yozish
        </button>
      </div>
    );
  }

  const filtering = query.trim() !== "" || kind !== "all" || mood !== "all";

  return (
    <div className="pt-10">
      <RecentDays entries={journal.entries} />

      <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,22rem)_1fr] lg:items-end lg:gap-12">
        <div className="relative">
          <label htmlFor="journal-search" className="sr-only">
            Sahifalardan qidirish
          </label>
          <Icon name="search" size={16} className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 text-ink-3" />
          <input
            ref={searchRef}
            id="journal-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Qidirish…"
            className="field pl-7"
            autoComplete="off"
          />
        </div>
        <div className="flex flex-col gap-3">
          <div role="group" aria-label="Turi bo‘yicha" className="flex flex-wrap gap-2">
            <button type="button" className="chip min-h-9 text-sm" aria-pressed={kind === "all"} onClick={() => setKind("all")}>
              Hammasi
            </button>
            {KINDS.map((k) => (
              <button key={k.id} type="button" className="chip min-h-9 text-sm" aria-pressed={kind === k.id} onClick={() => setKind(kind === k.id ? "all" : k.id)}>
                {k.name}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Kayfiyat bo‘yicha" className="flex flex-wrap gap-2">
            {MOODS.map((m) => (
              <button
                key={m.id}
                type="button"
                className="chip min-h-9 gap-2 text-sm"
                aria-pressed={mood === m.id}
                onClick={() => setMood(mood === m.id ? "all" : m.id)}
              >
                <MoodDot mood={m.id} size={8} />
                {m.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4 text-sm text-ink-3">
        <p aria-live="polite">
          {filtering ? `${filtered.length} ta sahifa topildi` : `${journal.entries.length} ta sahifa`}
          <span className="sr-only">{announce ? `. ${announce}` : ""}</span>
        </p>
        {filtering && (
          <button
            type="button"
            className="btn btn-quiet min-h-8 px-0 text-sm"
            onClick={() => {
              setQuery("");
              setKind("all");
              setMood("all");
              searchRef.current?.focus();
            }}
          >
            <Icon name="close" size={14} />
            Filtrni tozalash
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="py-16 text-ink-2">Bu so‘rov bo‘yicha sahifa topilmadi.</p>
      ) : (
        groups.map((g) => (
          <section key={g.key} aria-labelledby={`m-${g.key}`} className="mt-12">
            <h3 id={`m-${g.key}`} className="eyebrow">
              {g.label}
            </h3>
            <ol className="mt-4 divide-y divide-[var(--line)]">
              <AnimatePresence initial={false}>
                {g.items.map((e) => (
                  <motion.li
                    key={e.id}
                    layout="position"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.5, ease }}
                    className="overflow-hidden"
                  >
                    <EntryItem
                      entry={e}
                      onSave={(patch) => {
                        journal.update(e.id, patch);
                        setAnnounce("Sahifa yangilandi.");
                      }}
                      onDelete={() => {
                        journal.remove(e.id);
                        setAnnounce("Sahifa o‘chirildi.");
                        searchRef.current?.focus();
                      }}
                    />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
          </section>
        ))
      )}
    </div>
  );
}

function EntryItem({
  entry,
  onSave,
  onDelete,
}: {
  entry: JournalEntry;
  onSave: (patch: { text: string; mood?: MoodId }) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(entry.text);
  const [draftMood, setDraftMood] = useState<MoodId | undefined>(entry.mood);
  const [expanded, setExpanded] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const area = useAutoGrow(editing ? draft : "", 160);
  const restoreFocus = useRef(false);

  useEffect(() => {
    if (editing) area.current?.focus();
    else if (restoreFocus.current) {
      restoreFocus.current = false;
      editButton.current?.focus();
    }
  }, [editing, area]);

  const isLong = entry.text.length > LONG;
  const shown = isLong && !expanded ? `${entry.text.slice(0, LONG).replace(/\s+\S*$/, "")}…` : entry.text;
  const edited = entry.updatedAt - entry.createdAt > 60_000;

  const close = () => {
    restoreFocus.current = true;
    setEditing(false);
  };

  return (
    <article aria-label={`${formatDay(entry.createdAt)}, ${formatTime(entry.createdAt)}`} className="py-8">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-3">
        <time dateTime={new Date(entry.createdAt).toISOString()} className="text-ink-2">
          {formatDay(entry.createdAt)} · {formatTime(entry.createdAt)}
        </time>
        <span className="inline-flex items-center gap-1.5">
          {entry.kind === "lahza" && <Icon name="leaf" size={13} />}
          {KIND_NAME[entry.kind]}
        </span>
        {entry.mood && (
          <span className="inline-flex items-center gap-2">
            <MoodDot mood={entry.mood} size={8} />
            {MOOD_BY_ID[entry.mood].name}
          </span>
        )}
        {edited && <span>(tahrirlangan)</span>}
      </header>

      {entry.prompt && <p className="mt-4 text-[0.95rem] text-ink-3 italic">{entry.prompt}</p>}

      {editing ? (
        <form
          className="mt-4"
          onSubmit={(ev) => {
            ev.preventDefault();
            const text = draft.trim();
            if (!text) return;
            onSave({ text, mood: draftMood });
            close();
          }}
          onKeyDown={(ev) => {
            if (ev.key === "Escape") {
              setDraft(entry.text);
              setDraftMood(entry.mood);
              close();
            }
          }}
        >
          <label htmlFor={`edit-${entry.id}`} className="sr-only">
            Sahifani tahrirlash
          </label>
          <textarea
            id={`edit-${entry.id}`}
            ref={area}
            value={draft}
            maxLength={MAX_ENTRY_CHARS}
            onChange={(ev) => setDraft(ev.target.value)}
            className="font-display block w-full resize-none border-0 border-b border-line-strong bg-transparent pb-4 text-[1.2rem] leading-[1.7] text-ink outline-none"
          />
          <div className="mt-5">
            <MoodPicker value={draftMood} onChange={setDraftMood} label="Kayfiyat" compact />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="submit" className="btn btn-primary min-h-10 px-5 text-sm" disabled={!draft.trim()}>
              Saqlash
            </button>
            <button
              type="button"
              className="btn btn-quiet min-h-10 text-sm"
              onClick={() => {
                setDraft(entry.text);
                setDraftMood(entry.mood);
                close();
              }}
            >
              Bekor qilish
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className={`font-display mt-4 max-w-3xl whitespace-pre-wrap text-ink ${entry.kind === "lahza" ? "text-[1.3rem] leading-[1.6]" : "text-[1.2rem] leading-[1.75]"}`}>
            {shown}
          </p>
          {isLong && (
            <button type="button" className="link-underline mt-3 text-sm text-ink-2" aria-expanded={expanded} onClick={() => setExpanded((x) => !x)}>
              {expanded ? "Qisqartirish" : "To‘liq o‘qish"}
            </button>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-1">
            <button
              ref={editButton}
              type="button"
              className="btn btn-quiet min-h-9 px-0 pr-4 text-sm"
              onClick={() => {
                setDraft(entry.text);
                setDraftMood(entry.mood);
                setEditing(true);
              }}
            >
              Tahrirlash
            </button>
            <ConfirmAction
              label="O‘chirish"
              question="Bu sahifa o‘chirilsinmi?"
              onConfirm={onDelete}
              className="btn btn-quiet min-h-9 text-sm"
              icon={<Icon name="trash" size={14} />}
            />
          </div>
        </>
      )}
    </article>
  );
}

/** The last two weeks as a quiet row of days. No scores, no trend line. */
function RecentDays({ entries }: { entries: JournalEntry[] }) {
  const [today, setToday] = useState<number | null>(null);
  useEffect(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- "today" is only known in the browser
    setToday(d.getTime());
  }, []);

  const days = useMemo(() => {
    if (today === null) return [];
    const out: Array<{ start: number; moods: MoodId[]; count: number }> = [];
    for (let i = 13; i >= 0; i--) {
      const start = new Date(today);
      start.setDate(start.getDate() - i);
      const s = start.getTime();
      const end = new Date(s);
      end.setDate(end.getDate() + 1);
      const inDay = entries.filter((e) => e.createdAt >= s && e.createdAt < end.getTime());
      const moods = [...new Set(inDay.map((e) => e.mood).filter(Boolean) as MoodId[])];
      out.push({ start: s, moods, count: inDay.length });
    }
    return out;
  }, [entries, today]);

  if (!days.length) return <div className="h-[5.5rem]" aria-hidden="true" />;

  return (
    <figure>
      <figcaption className="eyebrow">So‘nggi ikki hafta</figcaption>
      <ol className="mt-5 grid grid-cols-7 gap-y-5 sm:grid-cols-14">
        {days.map((d) => {
          const label = `${formatDay(d.start)}: ${
            d.count === 0 ? "yozuv yo‘q" : `${d.count} ta yozuv${d.moods.length ? ` — ${d.moods.map((m) => MOOD_BY_ID[m].name).join(", ")}` : ""}`
          }`;
          return (
            <li key={d.start} aria-label={label} className="flex flex-col items-center gap-2">
              <span className="flex h-6 items-center justify-center -space-x-1" aria-hidden="true">
                {d.moods.length ? (
                  d.moods.slice(0, 3).map((m) => <MoodDot key={m} mood={m} size={10} />)
                ) : d.count ? (
                  <span className="h-2 w-2 rounded-full bg-[var(--ink-3)]" />
                ) : (
                  <span className="h-1 w-1 rounded-full bg-[var(--line-strong)]" />
                )}
              </span>
              <span className="text-[0.7rem] text-ink-3 tabular-nums" aria-hidden="true">
                {new Date(d.start).getDate()}
              </span>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
