"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { WrongPassphraseError } from "@/lib/journal/crypto";
import type { EntryKind } from "@/lib/journal/model";
import { useJournal, type Journal } from "@/lib/journal/useJournal";
import { useSaved } from "@/lib/saved";
import { Composer } from "./Composer";
import { EntryList } from "./EntryList";
import { ConfirmAction, ease } from "./parts";
import { PassField, Protection } from "./Protection";
import { SavedList } from "./SavedList";

type Tab = "yozish" | "sahifalar" | "saqlanganlar" | "himoya";
const TAB_IDS: Tab[] = ["yozish", "sahifalar", "saqlanganlar", "himoya"];

/** lock again after this long away from the journal */
const AUTO_LOCK_MS = 10 * 60 * 1000;

export function JournalApp() {
  const journal = useJournal();
  const { items: saved } = useSaved();
  const [tab, setTab] = useState<Tab>("yozish");
  const [kind, setKind] = useState<EntryKind>("kun");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const awaySince = useRef<number | null>(null);
  const { lock, isProtected, status } = journal;

  // deep links: /kundalik?yoz=lahza, /kundalik#saqlanganlar
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const yoz = params.get("yoz");
    /* eslint-disable react-hooks/set-state-in-effect -- the URL is read once the page is in the browser */
    if (yoz === "lahza" || yoz === "kun" || yoz === "eslatma") {
      setKind(yoz);
      setTab("yozish");
    }
    const hash = window.location.hash.slice(1) as Tab;
    if (TAB_IDS.includes(hash)) setTab(hash);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // lock an encrypted journal after a while away (another tab, or another page of the site)
  useEffect(() => {
    if (!isProtected || status !== "open") return;
    if (awaySince.current && Date.now() - awaySince.current > AUTO_LOCK_MS) void lock();
    awaySince.current = null;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") awaySince.current = Date.now();
      else if (awaySince.current && Date.now() - awaySince.current > AUTO_LOCK_MS) void lock();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      awaySince.current = Date.now();
    };
  }, [isProtected, status, lock]);

  if (status === "loading") return <div className="min-h-[60vh]" aria-busy="true" />;
  if (status === "locked") return <LockScreen journal={journal} />;

  const tabs: Array<{ id: Tab; label: string; count?: number }> = [
    { id: "yozish", label: "Yozish" },
    { id: "sahifalar", label: "Sahifalarim", count: journal.entries.length },
    { id: "saqlanganlar", label: "Saqlanganlar", count: saved.length },
    { id: "himoya", label: "Himoya" },
  ];

  const select = (t: Tab) => {
    setTab(t);
    const url = new URL(window.location.href);
    url.hash = t === "yozish" ? "" : t;
    url.searchParams.delete("yoz");
    window.history.replaceState(window.history.state, "", url);
  };

  const onTabKey = (e: KeyboardEvent, i: number) => {
    const last = tabs.length - 1;
    let next = -1;
    if (e.key === "ArrowRight") next = i === last ? 0 : i + 1;
    if (e.key === "ArrowLeft") next = i === 0 ? last : i - 1;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = last;
    if (next < 0) return;
    e.preventDefault();
    select(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 sm:px-8">
      <div className="flex items-end justify-between gap-4 border-b border-line">
        <div role="tablist" aria-label="Kundalik bo‘limlari" className="no-scrollbar -mx-5 flex overflow-x-auto px-3 sm:mx-0 sm:gap-1 sm:px-0">
          {tabs.map((t, i) => {
            const selected = t.id === tab;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={`ktab-${t.id}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={`kpanel-${t.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(t.id)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={`relative shrink-0 px-2.5 pt-2 pb-4 text-sm transition-colors duration-500 sm:px-4 sm:text-[0.95rem] ${selected ? "text-ink" : "text-ink-3 hover:text-ink"}`}
              >
                {t.label}
                {t.count ? <span className="ml-2 hidden text-xs text-ink-3 tabular-nums sm:inline">{t.count}</span> : null}
                {selected && <motion.span layoutId="kundalik-tab" className="absolute inset-x-3 -bottom-px h-px bg-[var(--ink)]" transition={{ duration: 0.6, ease }} />}
              </button>
            );
          })}
        </div>
        {journal.isProtected && (
          <button type="button" className="btn btn-quiet mb-2 hidden min-h-9 shrink-0 text-sm sm:inline-flex" onClick={() => void journal.lock()}>
            <Icon name="lock" size={14} />
            Qulflash
          </button>
        )}
      </div>

      {journal.saveFailed && (
        <p role="alert" className="mt-6 text-sm text-ink">
          Oxirgi o‘zgarishni saqlab bo‘lmadi — brauzer xotirasi to‘lgan yoki saytga ma’lumot saqlash taqiqlangan bo‘lishi mumkin.
        </p>
      )}

      <div id={`kpanel-${tab}`} role="tabpanel" aria-labelledby={`ktab-${tab}`} className="outline-none">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.5, ease }}>
            {tab === "yozish" && <Composer journal={journal} initialKind={kind} onShowEntries={() => select("sahifalar")} />}
            {tab === "sahifalar" && <EntryList journal={journal} onWrite={() => select("yozish")} />}
            {tab === "saqlanganlar" && <SavedList />}
            {tab === "himoya" && <Protection journal={journal} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function LockScreen({ journal }: { journal: Journal }) {
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!pass) return;
    setBusy(true);
    setError("");
    try {
      await journal.unlock(pass);
    } catch (err) {
      setError(err instanceof WrongPassphraseError ? "Parol mos kelmadi. Yana bir bor urinib ko‘r." : "Kundalikni ochib bo‘lmadi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 sm:px-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease }}
        className="max-w-md border-t border-line pt-12"
      >
        <Icon name="lock" size={22} className="text-ink-2" />
        <h2 className="font-display mt-6 text-[clamp(1.8rem,3.5vw,2.5rem)] leading-tight text-ink">Kundaliging qulflangan.</h2>
        <p className="mt-4 text-ink-2">Ochish uchun parolingni yoz. U faqat shu qurilmada tekshiriladi.</p>
        <form onSubmit={submit} className="mt-10 space-y-6">
          <PassField id="unlock-pass" label="Parol" value={pass} onChange={setPass} autoComplete="current-password" autoFocus />
          <p role="alert" className="min-h-5 text-sm text-ink">
            {error}
          </p>
          <button type="submit" className="btn btn-primary" disabled={busy || !pass}>
            <Icon name="unlock" size={16} />
            {busy ? "Ochilmoqda…" : "Ochish"}
          </button>
        </form>
        <details className="mt-14 text-sm text-ink-2">
          <summary className="cursor-pointer text-ink-3 hover:text-ink">Parolni unutdingmi?</summary>
          <div className="mt-4 space-y-4 leading-relaxed">
            <p>
              Parol hech qayerda saqlanmaydi, shuning uchun uni tiklab bo‘lmaydi. Agar uni eslay olmasang, yagona yo‘l — qulflangan
              kundalikni o‘chirib, yangidan boshlash.
            </p>
            <ConfirmAction
              label="Kundalikni o‘chirib, yangidan boshlash"
              question="Barcha yozuvlar butunlay o‘chirilsinmi?"
              className="btn btn-ghost text-sm"
              onConfirm={journal.clearAll}
            />
          </div>
        </details>
      </motion.div>
    </div>
  );
}
