"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { detectCrisis } from "@/lib/chat/crisis";
import { MAX_MESSAGE_CHARS, cleanText, type ChatTurn } from "@/lib/chat/validate";
import { KEYS, readJSON, removeKey, writeJSON } from "@/lib/storage";

type Msg = {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** local notes (greeting, refusal note) are shown but never sent to the model */
  local?: boolean;
  pending?: boolean;
  error?: string;
  stopped?: boolean;
};

type Status = "checking" | "ready" | "unconfigured";

const GREETING: Msg = {
  id: "greeting",
  role: "assistant",
  local: true,
  content:
    "Assalomu alaykum. Men Ko‘ngildoshman. Shoshilmasdan, xohlagan narsangni yozishing mumkin — men tinglayman. Bugun ko‘nglingda nima bor?",
};

const STARTERS = ["Bugun juda charchadim.", "Ichim notinch, sababini bilmayman.", "Shunchaki kim bilandir gaplashgim keldi.", "Kechasi uxlay olmayapman."];

const ERRORS: Record<string, string> = {
  busy: "Hozir juda ko‘p odam yozyapti. Bir ozdan keyin yana urinib ko‘r.",
  network: "Aloqa uzilib qoldi. Internetni tekshirib, yana urinib ko‘r.",
  upstream: "Nimadir noto‘g‘ri ketdi. Yana bir bor urinib ko‘r.",
  auth: "Ko‘ngildosh hozir ishlamayapti — sozlamalarida muammo bor. Sayt egasi buni tekshirishi kerak.",
  too_long: "Xabar juda uzun. Uni biroz qisqartirib yubor.",
  invalid: "Xabarni yuborib bo‘lmadi. Yana bir bor urinib ko‘r.",
  empty: "Xabarni yuborib bo‘lmadi. Yana bir bor urinib ko‘r.",
};

const REFUSAL_NOTE =
  "Kechir, bu haqda javob bera olmayman. Agar hozir senga og‘ir bo‘lsa, yoningdagi ishonchli odamga ayt. Xavf bo‘lsa — 112 ga qo‘ng‘iroq qil.";

let counter = 0;
const newId = () => `m${++counter}-${Math.random().toString(36).slice(2, 8)}`;

function storageArea(persist: boolean) {
  return persist ? "local" : "session";
}

export function Companion() {
  const [status, setStatus] = useState<Status>("checking");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [crisis, setCrisis] = useState(false);
  const [persist, setPersist] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [note, setNote] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // configuration check + restore this tab's (or this device's) conversation
  useEffect(() => {
    let alive = true;
    fetch("/api/chat", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { configured?: boolean }) => alive && setStatus(d.configured ? "ready" : "unconfigured"))
      .catch(() => alive && setStatus("ready"));
    const keep = readJSON<boolean>(KEYS.chatPersist, false);
    const saved = readJSON<Msg[]>(KEYS.chat, [], storageArea(keep));
    /* eslint-disable react-hooks/set-state-in-effect -- restoring stored state after hydration */
    setPersist(keep);
    if (Array.isArray(saved)) {
      setMessages(saved.filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string").map((m) => ({ ...m, pending: false })));
    }
    /* eslint-enable react-hooks/set-state-in-effect */
    return () => {
      alive = false;
      abortRef.current?.abort();
    };
  }, []);

  // store the conversation once a reply has finished
  useEffect(() => {
    if (streaming || status === "checking") return;
    const area = storageArea(persist);
    if (messages.length) writeJSON(KEYS.chat, messages, area);
    else removeKey(KEYS.chat, area);
  }, [messages, persist, streaming, status]);

  const scrollToEnd = useCallback((smooth = true) => {
    requestAnimationFrame(() => endRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "end" }));
  }, []);

  const send = useCallback(
    async (text: string, history: Msg[]) => {
      const user: Msg = { id: newId(), role: "user", content: text };
      const reply: Msg = { id: newId(), role: "assistant", content: "", pending: true };
      const next = [...history, user, reply];
      setMessages(next);
      setStreaming(true);
      setNote("");
      setAnnounce("");
      scrollToEnd();

      const payload: ChatTurn[] = [...history, user]
        .filter((m) => !m.local && !m.error && m.content.trim())
        .map((m) => ({ role: m.role, content: m.content }));

      const controller = new AbortController();
      abortRef.current = controller;
      const patch = (fn: (m: Msg) => Msg) => setMessages((list) => list.map((m) => (m.id === reply.id ? fn(m) : m)));

      let full = "";
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ messages: payload }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) {
          const data = (await res.json().catch(() => ({}))) as { error?: string; retryAfter?: number };
          if (data.error === "not_configured") {
            setStatus("unconfigured");
            setMessages(history);
            return;
          }
          const msg =
            data.error === "rate_limited"
              ? `Biroz tin olaylik. Taxminan ${Math.max(1, Math.ceil((data.retryAfter ?? 60) / 60))} daqiqadan keyin yana yoza olasan.`
              : ERRORS[data.error ?? ""] ?? ERRORS.upstream;
          patch((m) => ({ ...m, pending: false, error: msg }));
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let ended = false;
        while (!ended) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let nl: number;
          while ((nl = buffer.indexOf("\n")) >= 0) {
            const line = buffer.slice(0, nl).trim();
            buffer = buffer.slice(nl + 1);
            if (!line) continue;
            let ev: { type: string; text?: string; code?: string };
            try {
              ev = JSON.parse(line);
            } catch {
              continue;
            }
            if (ev.type === "text" && ev.text) {
              full += ev.text;
              const snapshot = full;
              patch((m) => ({ ...m, pending: false, content: snapshot }));
            } else if (ev.type === "refusal") {
              full = REFUSAL_NOTE;
              // neither the declined message nor the note goes into later turns, so one refusal doesn't repeat
              setMessages((list) =>
                list.map((m) =>
                  m.id === reply.id ? { ...m, pending: false, local: true, content: REFUSAL_NOTE } : m.id === user.id ? { ...m, local: true } : m,
                ),
              );
              ended = true;
            } else if (ev.type === "error") {
              const msg = ERRORS[ev.code ?? ""] ?? ERRORS.upstream;
              patch((m) => ({ ...m, pending: false, error: msg }));
              ended = true;
            } else if (ev.type === "done") {
              ended = true;
            }
          }
        }
        if (!full) patch((m) => (m.error ? m : { ...m, pending: false, error: ERRORS.upstream }));
        else setAnnounce(`Ko‘ngildosh: ${full}`);
      } catch {
        if (controller.signal.aborted) {
          patch((m) => (full ? { ...m, pending: false, stopped: true } : { ...m, pending: false, error: "To‘xtatildi." }));
        } else {
          patch((m) => ({ ...m, pending: false, error: ERRORS.network }));
        }
      } finally {
        abortRef.current = null;
        setStreaming(false);
        scrollToEnd();
      }
    },
    [scrollToEnd],
  );

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (streaming) return;
    const text = cleanText(draft);
    if (!text) return;
    if (text.length > MAX_MESSAGE_CHARS) {
      setNote(ERRORS.too_long);
      return;
    }
    if (detectCrisis(text)) setCrisis(true);
    setDraft("");
    setConfirmDelete(false);
    void send(text, messages.filter((m) => !m.pending));
  };

  const retry = (failedId: string) => {
    if (streaming) return;
    const i = messages.findIndex((m) => m.id === failedId);
    const user = messages[i - 1];
    if (i < 1 || !user || user.role !== "user") return;
    void send(user.content, messages.slice(0, i - 1));
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  const clearAll = () => {
    abortRef.current?.abort();
    setMessages([]);
    removeKey(KEYS.chat, "local");
    removeKey(KEYS.chat, "session");
    setCrisis(false);
    setConfirmDelete(false);
    setNote("Suhbat o‘chirildi.");
    inputRef.current?.focus();
  };

  const togglePersist = () => {
    const next = !persist;
    setPersist(next);
    writeJSON(KEYS.chatPersist, next);
    // move the conversation to the chosen place and leave nothing behind in the other
    removeKey(KEYS.chat, storageArea(!next));
    if (messages.length) writeJSON(KEYS.chat, messages, storageArea(next));
  };

  // grow the textarea with its content
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [draft]);

  if (status === "unconfigured") return <SetupNotice />;

  const shown = [GREETING, ...messages];
  const nearLimit = draft.length > MAX_MESSAGE_CHARS * 0.8;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col px-5 sm:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5 text-sm">
        <button type="button" role="switch" aria-checked={persist} onClick={togglePersist} className="chip min-h-9 text-sm">
          <Icon name={persist ? "lock" : "unlock"} size={15} />
          Shu qurilmada saqlash
        </button>
        <div className="flex items-center gap-1">
          {messages.length > 0 && !confirmDelete && (
            <button type="button" className="btn btn-quiet text-sm" onClick={() => setConfirmDelete(true)}>
              <Icon name="trash" size={15} />
              Suhbatni o‘chirish
            </button>
          )}
          {confirmDelete && (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="O‘chirishni tasdiqlash">
              <span className="text-ink-2">Butun suhbat o‘chiriladi.</span>
              <button type="button" className="chip min-h-9 text-sm" onClick={clearAll}>
                Ha, o‘chirish
              </button>
              <button type="button" className="btn btn-quiet text-sm" onClick={() => setConfirmDelete(false)}>
                Bekor qilish
              </button>
            </div>
          )}
        </div>
      </div>
      <p className="-mt-3 mb-8 text-xs text-ink-3">
        {persist ? "Suhbat shu qurilmada saqlanadi, toki o‘zing o‘chirmaguningcha." : "Suhbat faqat shu oynada turadi va oyna yopilganda o‘chadi."}
      </p>

      <div role="log" aria-label="Suhbat" aria-live="off" className="flex flex-col gap-8 pb-10">
        <AnimatePresence initial={false}>
          {shown.map((m) => (
            <motion.div
              key={m.id}
              layout="position"
              initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
            >
              {m.role === "user" ? (
                <div className="max-w-[85%] rounded-[1.4rem] rounded-br-md bg-surface-strong px-5 py-3.5 text-[1.02rem] leading-relaxed whitespace-pre-wrap text-ink">
                  <span className="sr-only">Sen: </span>
                  {m.content}
                </div>
              ) : (
                <div className="max-w-[92%]">
                  <span className="sr-only">Ko‘ngildosh: </span>
                  {m.pending ? (
                    <TypingDots />
                  ) : m.content ? (
                    <p className={`font-display text-[1.28rem] leading-[1.55] whitespace-pre-wrap ${m.local ? "text-ink-2" : "text-ink"}`}>
                      {m.content}
                      {m.stopped && <span className="ml-2 font-sans text-xs text-ink-3">(to‘xtatildi)</span>}
                    </p>
                  ) : null}
                  {m.error && (
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-ink-2" role="alert">
                      <span>{m.error}</span>
                      <button type="button" className="chip min-h-8 text-sm" onClick={() => retry(m.id)} disabled={streaming}>
                        <Icon name="refresh" size={14} />
                        Qayta yuborish
                      </button>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={endRef} />
      </div>
        {messages.length === 0 && status === "ready" && (
          <div className="-mt-4 flex flex-wrap gap-2 pb-10" role="group" aria-label="Boshlash uchun">
            {STARTERS.map((s) => (
              <button
                key={s}
                type="button"
                className="chip text-sm"
                onClick={() => {
                  setDraft(s);
                  inputRef.current?.focus();
                }}
              >
                {s}
              </button>
            ))}
          </div>
        )}

      <p className="sr-only" aria-live="polite">
        {streaming ? "Ko‘ngildosh yozmoqda…" : announce}
      </p>

      <div className="sticky bottom-0 z-10 -mx-5 bg-[linear-gradient(to_top,var(--bg)_72%,transparent)] px-5 pt-8 pb-5 sm:-mx-8 sm:px-8">
        <AnimatePresence>{crisis && <SupportCard onClose={() => setCrisis(false)} />}</AnimatePresence>
        <form onSubmit={submit} className="rounded-[1.6rem] border border-line-strong bg-[var(--surface)] p-2 shadow-[var(--shadow)] backdrop-blur-xl focus-within:border-[var(--ink-3)]">
          <label htmlFor="kongil-input" className="sr-only">
            Xabaring
          </label>
          <textarea
            id="kongil-input"
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKey}
            rows={1}
            maxLength={MAX_MESSAGE_CHARS + 200}
            placeholder="Ko‘nglingdagini yoz…"
            disabled={status === "checking"}
            className="block max-h-[220px] min-h-12 w-full resize-none bg-transparent px-4 py-3 text-[1.02rem] leading-relaxed text-ink outline-none placeholder:text-ink-3"
          />
          <div className="flex items-center justify-between gap-3 px-2 pb-1">
            <span className={`text-xs tabular-nums ${draft.length > MAX_MESSAGE_CHARS ? "text-ink" : "text-ink-3"}`} aria-live="polite">
              {nearLimit ? `${draft.length} / ${MAX_MESSAGE_CHARS}` : "Enter — yuborish, Shift+Enter — yangi qator"}
            </span>
            {streaming ? (
              <button type="button" className="btn btn-ghost min-h-10 px-4 text-sm" onClick={() => abortRef.current?.abort()}>
                <Icon name="stop" size={14} />
                To‘xtatish
              </button>
            ) : (
              <button type="submit" className="btn btn-primary min-h-10 px-4 text-sm" disabled={!draft.trim() || status === "checking"}>
                Yuborish
                <Icon name="send" size={15} />
              </button>
            )}
          </div>
        </form>
        <p className="mt-3 text-center text-xs leading-relaxed text-ink-3">
          {note ? <span role="status">{note} </span> : null}
          Ko‘ngildosh — sun’iy intellekt va xato qilishi mumkin. U shifokor yoki psixolog emas. Xavf bo‘lsa — 112.{" "}
          <Link href="/maxfiylik" className="underline underline-offset-2 hover:text-ink">
            Maxfiylik
          </Link>
        </p>
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1.5 py-3" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-2 w-2 rounded-full bg-[var(--ink-3)]"
          animate={{ opacity: [0.25, 1, 0.25], scale: [0.85, 1, 0.85] }}
          transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.22, ease: "easeInOut" }}
        />
      ))}
    </span>
  );
}

function SupportCard({ onClose }: { onClose: () => void }) {
  return (
    <motion.aside
      role="alert"
      aria-labelledby="support-title"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.5 }}
      className="mb-4 rounded-[1.4rem] border border-line-strong bg-[var(--bg-2)] p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="support-title" className="font-display text-xl text-ink">
            Yolg‘iz emassan.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            Agar hozir hayotingga xavf bo‘lsa yoki o‘zingga zarar yetkazish haqida o‘ylayotgan bo‘lsang, iltimos, hoziroq odamlardan
            yordam so‘ra. Yoningdagi ishonchli odamga ayt — yolg‘iz qolma.
          </p>
        </div>
        <button type="button" onClick={onClose} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-3 hover:text-ink" aria-label="Yopish">
          <Icon name="close" size={16} />
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <a href="tel:112" className="btn btn-primary min-h-10 px-4 text-sm">
          112 — favqulodda yordam
        </a>
        <a href="tel:103" className="btn btn-ghost min-h-10 px-4 text-sm">
          103 — tez yordam
        </a>
      </div>
    </motion.aside>
  );
}

function SetupNotice() {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-28 sm:px-8">
      <div className="rounded-[2rem] border border-line p-8 sm:p-12" style={{ background: "radial-gradient(120% 90% at 50% 0%, var(--surface-strong), transparent 70%)" }}>
        <p className="eyebrow">Hozircha ulanmagan</p>
        <h2 className="font-display mt-5 text-[clamp(1.8rem,3.4vw,2.6rem)] leading-tight text-ink">Ko‘ngildosh hali ishga tushirilmagan.</h2>
        <p className="mt-5 max-w-xl leading-relaxed text-ink-2">
          Suhbatdosh ishlashi uchun sayt egasi sun’iy intellekt xizmatining kalitini serverga qo‘shishi kerak. Shu orada mana bular senga
          yordam berishi mumkin:
        </p>
        <ul className="mt-8 divide-y divide-[var(--line)] border-y border-line">
          {[
            ["/tinchlanish", "Bir lahza o‘zing uchun", "Sekin nafas mashqi"],
            ["/tovushlar", "Tabiat tovushlari", "Yomg‘ir, o‘rmon, dengiz"],
            ["/kundalik", "Ichki kundaligim", "Ichingdagini yozib qo‘y"],
          ].map(([href, title, line]) => (
            <li key={href}>
              <Link href={href} className="group flex items-center justify-between gap-4 py-4">
                <span>
                  <span className="block text-ink">{title}</span>
                  <span className="text-sm text-ink-3">{line}</span>
                </span>
                <span className="text-ink-3 transition-transform duration-500 group-hover:translate-x-1">
                  <Icon name="arrow-right" size={18} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-ink-2">
          Agar hozir hayotingga xavf bo‘lsa, kutma: <a href="tel:112" className="text-ink underline underline-offset-4">112</a> yoki{" "}
          <a href="tel:103" className="text-ink underline underline-offset-4">103</a> raqamiga qo‘ng‘iroq qil.
        </p>
        <details className="mt-8 text-sm text-ink-3">
          <summary className="cursor-pointer text-ink-2">Sayt egasi uchun</summary>
          <p className="mt-3 leading-relaxed">
            Serverda <code className="rounded bg-surface-strong px-1.5 py-0.5 text-ink-2">ANTHROPIC_API_KEY</code> muhit o‘zgaruvchisini
            qo‘shing va saytni qayta ishga tushiring. Kalit faqat serverda ishlatiladi va brauzerga hech qachon yuborilmaydi. Batafsil —
            loyihadagi README faylida.
          </p>
        </details>
      </div>
    </div>
  );
}
