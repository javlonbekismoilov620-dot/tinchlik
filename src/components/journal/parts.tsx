"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MOODS, MOOD_BY_ID, type MoodId } from "@/lib/journal/model";

export const ease = [0.22, 1, 0.36, 1] as const;

export function MoodDot({ mood, size = 10 }: { mood: MoodId; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block shrink-0 rounded-full"
      style={{ width: size, height: size, background: MOOD_BY_ID[mood].tone, boxShadow: `0 0 0 3px color-mix(in srgb, ${MOOD_BY_ID[mood].tone} 22%, transparent)` }}
    />
  );
}

/** Six moods in a loose row. Choosing is optional and a second tap clears the choice. */
export function MoodPicker({
  value,
  onChange,
  label = "Hozir qanday his qilyapsan?",
  compact = false,
}: {
  value?: MoodId;
  onChange: (m: MoodId | undefined) => void;
  label?: string;
  compact?: boolean;
}) {
  return (
    <fieldset>
      <legend className={compact ? "sr-only" : "text-sm text-ink-2"}>
        {label} <span className="text-ink-3">(ixtiyoriy)</span>
      </legend>
      <div className={compact ? "flex flex-wrap gap-2" : "mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2"}>
        {MOODS.map((m) => {
          const on = value === m.id;
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? undefined : m.id)}
              className={`chip min-h-10 gap-2.5 text-sm ${compact ? "" : "justify-start"}`}
            >
              <MoodDot mood={m.id} size={9} />
              {m.name}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/**
 * A destructive action that asks once more, in place, before it happens.
 * Focus moves to the confirm button and back to the trigger on cancel.
 */
export function ConfirmAction({
  label,
  question,
  confirmLabel = "Ha, o‘chirish",
  onConfirm,
  className = "btn btn-quiet text-sm",
  icon,
}: {
  label: ReactNode;
  question: string;
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
  className?: string;
  icon?: ReactNode;
}) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const confirm = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);

  useEffect(() => {
    if (asking) confirm.current?.focus();
    else if (returnFocus.current) {
      returnFocus.current = false;
      trigger.current?.focus();
    }
  }, [asking]);

  if (!asking) {
    return (
      <button ref={trigger} type="button" className={className} onClick={() => setAsking(true)}>
        {icon}
        {label}
      </button>
    );
  }
  return (
    <span
      role="group"
      aria-label={question}
      className="inline-flex flex-wrap items-center gap-2 text-sm"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          returnFocus.current = true;
          setAsking(false);
        }
      }}
    >
      <span className="text-ink-2">{question}</span>
      <button
        ref={confirm}
        type="button"
        className="btn btn-primary min-h-9 px-4 text-sm"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await onConfirm();
          } finally {
            setBusy(false);
            setAsking(false);
          }
        }}
      >
        {confirmLabel}
      </button>
      <button
        type="button"
        className="btn btn-quiet min-h-9 text-sm"
        onClick={() => {
          returnFocus.current = true;
          setAsking(false);
        }}
      >
        Bekor qilish
      </button>
    </span>
  );
}

/** A short status line that fades in and is read out by screen readers. */
export function Notice({ text, tone = "calm" }: { text: string; tone?: "calm" | "warn" }) {
  return (
    <p aria-live="polite" className="min-h-6 text-sm">
      <AnimatePresence mode="wait">
        {text && (
          <motion.span
            key={text}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease }}
            className={tone === "warn" ? "text-ink" : "text-ink-2"}
          >
            {text}
          </motion.span>
        )}
      </AnimatePresence>
    </p>
  );
}

export function useAutoGrow(value: string, min = 0) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(min, el.scrollHeight)}px`;
  }, [value, min]);
  return ref;
}
