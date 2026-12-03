"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { JOURNAL_PROMPTS } from "@/content/reflections";
import { KINDS, MAX_ENTRY_CHARS, type EntryKind, type MoodId } from "@/lib/journal/model";
import type { Journal } from "@/lib/journal/useJournal";
import { MoodPicker, ease, useAutoGrow } from "./parts";

export function Composer({
  journal,
  initialKind,
  onShowEntries,
}: {
  journal: Journal;
  initialKind: EntryKind;
  onShowEntries: () => void;
}) {
  const [kind, setKind] = useState<EntryKind>(initialKind);
  const [mood, setMood] = useState<MoodId | undefined>();
  const [text, setText] = useState("");
  const [promptIndex, setPromptIndex] = useState<number | null>(null);
  const [withPrompt, setWithPrompt] = useState(true);
  const [saved, setSaved] = useState(false);
  const area = useAutoGrow(text, kind === "lahza" ? 120 : 220);

  // follow a new deep link (e.g. "Sokin lahza" from the breathing page) without an effect
  const [linkedKind, setLinkedKind] = useState(initialKind);
  if (linkedKind !== initialKind) {
    setLinkedKind(initialKind);
    setKind(initialKind);
  }

  // a question for the day; the date is only known in the browser
  useEffect(() => {
    const day = Math.floor(Date.now() / 86_400_000);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only value, set once after hydration
    setPromptIndex(day % JOURNAL_PROMPTS.length);
  }, []);

  const current = KINDS.find((k) => k.id === kind)!;
  const prompt = kind === "kun" && withPrompt && promptIndex !== null ? JOURNAL_PROMPTS[promptIndex] : undefined;
  const trimmed = text.trim();

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!trimmed) return;
    journal.add({ kind, text: trimmed.slice(0, MAX_ENTRY_CHARS), mood, prompt });
    setText("");
    setMood(undefined);
    setSaved(true);
    if (kind === "kun") setPromptIndex((i) => ((i ?? 0) + 1) % JOURNAL_PROMPTS.length);
  };

  return (
    <form onSubmit={submit} className="grid gap-10 pt-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
      <div className="min-w-0">
        <div role="group" aria-label="Yozuv turi" className="flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              className="chip min-h-10 text-sm"
              aria-pressed={kind === k.id}
              onClick={() => {
                setKind(k.id);
                setSaved(false);
              }}
            >
              {k.id === "lahza" && <Icon name="leaf" size={14} />}
              {k.name}
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm text-ink-3">{current.hint}</p>

        <AnimatePresence mode="wait" initial={false}>
          {prompt ? (
            <motion.div
              key={prompt}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.5, ease }}
              className="mt-10"
            >
              <p className="eyebrow">Bugungi savol</p>
              <p id="journal-prompt" className="font-display mt-3 text-[clamp(1.5rem,3vw,2.1rem)] leading-snug text-ink">
                {prompt}
              </p>
              <div className="mt-3 flex flex-wrap gap-1">
                <button type="button" className="btn btn-quiet min-h-9 px-0 pr-4 text-sm" onClick={() => setPromptIndex((i) => ((i ?? 0) + 1) % JOURNAL_PROMPTS.length)}>
                  <Icon name="refresh" size={14} />
                  Boshqa savol
                </button>
                <button type="button" className="btn btn-quiet min-h-9 text-sm" onClick={() => setWithPrompt(false)}>
                  Savolsiz yozish
                </button>
              </div>
            </motion.div>
          ) : kind === "kun" && !withPrompt ? (
            <motion.div key="no-prompt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-10">
              <button type="button" className="btn btn-quiet min-h-9 px-0 text-sm" onClick={() => setWithPrompt(true)}>
                <Icon name="plus" size={14} />
                Savol bilan yozish
              </button>
            </motion.div>
          ) : (
            <motion.div key="space" className="mt-10" />
          )}
        </AnimatePresence>

        <label htmlFor="journal-text" className="sr-only">
          {kind === "lahza" ? "Sokin lahza" : "Yozuving"}
        </label>
        <textarea
          id="journal-text"
          ref={area}
          value={text}
          maxLength={MAX_ENTRY_CHARS}
          aria-describedby={prompt ? "journal-prompt" : undefined}
          onChange={(e) => {
            setText(e.target.value);
            if (saved) setSaved(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={current.placeholder}
          className="font-display mt-6 block w-full resize-none border-0 border-b border-line bg-transparent pb-6 text-[1.35rem] leading-[1.7] text-ink outline-none placeholder:text-ink-3 focus:border-[var(--ink-3)]"
        />

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
          <button type="submit" className="btn btn-primary" disabled={!trimmed}>
            <Icon name="check" size={16} />
            {kind === "lahza" ? "Lahzani saqlash" : "Sahifani saqlash"}
          </button>
          <span className="hidden text-xs text-ink-3 md:inline">Ctrl + Enter — saqlash</span>
          {text.length > MAX_ENTRY_CHARS * 0.9 && (
            <span className="text-xs text-ink-3">
              {text.length} / {MAX_ENTRY_CHARS}
            </span>
          )}
        </div>
        <div aria-live="polite" className="mt-5 min-h-7">
          <AnimatePresence>
            {saved && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease }}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-2"
              >
                <span>Saqlandi. {journal.isProtected ? "Parol bilan shifrlangan holda" : "Faqat shu qurilmada"}.</span>
                <button type="button" onClick={onShowEntries} className="link-underline text-ink">
                  Sahifalarimni ko‘rish
                </button>
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      <aside className="flex flex-col gap-10 lg:border-l lg:border-line lg:pl-10">
        <MoodPicker value={mood} onChange={setMood} />
        <p className="text-sm leading-relaxed text-ink-3">
          Bu yerda yaxshi yoki yomon kayfiyat yo‘q. Har biri — shunchaki bugungi holat, va har birining o‘z o‘rni bor.
        </p>
        <p className="flex items-start gap-3 text-sm leading-relaxed text-ink-3">
          <Icon name={journal.isProtected ? "lock" : "info"} size={16} className="mt-0.5 shrink-0" />
          {journal.isProtected
            ? "Kundaliging parol bilan shifrlangan. Yozganlaring shu qurilmada, faqat sen ocha oladigan holda turadi."
            : "Yozganlaring shu qurilmada qoladi va hech qayerga yuborilmaydi. Xohlasang, «Himoya» bo‘limida parol qo‘yishing mumkin."}
        </p>
      </aside>
    </form>
  );
}
