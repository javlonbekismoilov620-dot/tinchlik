"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { MIN_PASSPHRASE, cryptoAvailable } from "@/lib/journal/crypto";
import { toPlainText } from "@/lib/journal/model";
import type { Journal } from "@/lib/journal/useJournal";
import { CloudBackup } from "./CloudBackup";
import { ConfirmAction, Notice } from "./parts";

function Block({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return (
    <section aria-labelledby={id} className="grid gap-5 border-t border-line py-12 first:border-t-0 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-12">
      <h3 id={id} className="font-display text-[1.6rem] leading-tight text-ink">
        {title}
      </h3>
      <div className="max-w-2xl space-y-5 leading-relaxed text-ink-2">{children}</div>
    </section>
  );
}

function download(name: string, type: string, content: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function stamp() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function Protection({ journal }: { journal: Journal }) {
  const [notice, setNotice] = useState<{ where: "pass" | "delete"; text: string } | null>(null);

  return (
    <div className="pt-6">
      <Block title="Qayerda saqlanadi?" id="p-where">
        <p>
          Kundaliging shu brauzerning xotirasida (localStorage) turadi. U bizning serverimizga yuborilmaydi, biz uni ko‘ra olmaymiz va
          kayfiyat belgilaring hech qachon reklama yoki tahlil uchun ishlatilmaydi.
        </p>
        <p>
          Shuning uchun boshqa qurilmada kundalik ko‘rinmaydi, brauzer ma’lumotlarini tozalasang esa o‘chib ketadi. Muhim yozuvlardan
          vaqti-vaqti bilan nusxa olib qo‘yish foydali.
        </p>
      </Block>

      <Block title="Parol" id="p-pass">
        <Passphrase journal={journal} onDone={(text) => setNotice({ where: "pass", text })} />
        <Notice text={notice?.where === "pass" ? notice.text : ""} />
      </Block>

      <CloudBackup journal={journal} Block={Block} />

      <Block title="Nusxa olish" id="p-export">
        <p>Yozuvlaringni faylga yuklab olishing mumkin. Fayl shifrlanmagan bo‘ladi — uni xavfsiz joyda saqla.</p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={journal.entries.length === 0}
            onClick={() => download(`sukun-kundalik-${stamp()}.txt`, "text/plain;charset=utf-8", toPlainText(journal.entries))}
          >
            <Icon name="download" size={16} />
            Matn (.txt)
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={journal.entries.length === 0}
            onClick={() =>
              download(
                `sukun-kundalik-${stamp()}.json`,
                "application/json",
                JSON.stringify({ app: "SUKUN", version: 1, exportedAt: new Date().toISOString(), entries: journal.entries }, null, 2),
              )
            }
          >
            <Icon name="download" size={16} />
            JSON
          </button>
        </div>
        {journal.entries.length === 0 && <p className="text-sm text-ink-3">Hali yuklab olinadigan yozuv yo‘q.</p>}
      </Block>

      <Block title="Hammasini o‘chirish" id="p-delete">
        <p>
          Barcha sahifalar, kayfiyat belgilari va parol himoyasi shu qurilmadan butunlay o‘chiriladi. Buni ortga qaytarib bo‘lmaydi.
        </p>
        <ConfirmAction
          label="Hammasini o‘chirish"
          question="Kundalik butunlay o‘chirilsinmi?"
          className="btn btn-ghost"
          icon={<Icon name="trash" size={16} />}
          onConfirm={async () => {
            await journal.clearAll();
            setNotice({ where: "delete", text: "Kundalik o‘chirildi." });
          }}
        />
        <Notice text={notice?.where === "delete" ? notice.text : ""} />
      </Block>
    </div>
  );
}

function Passphrase({ journal, onDone }: { journal: Journal; onDone: (msg: string) => void }) {
  const [mode, setMode] = useState<"idle" | "set" | "change" | "remove">("idle");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [understood, setUnderstood] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const idleRef = useRef<HTMLDivElement>(null);
  const focusIdle = useRef(false);

  useEffect(() => {
    if (mode === "idle" && focusIdle.current) {
      focusIdle.current = false;
      idleRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    }
  }, [mode]);

  const reset = () => {
    focusIdle.current = true;
    setMode("idle");
    setCurrent("");
    setNext("");
    setRepeat("");
    setUnderstood(false);
    setError("");
  };

  if (!cryptoAvailable()) {
    return <p>Bu brauzer shifrlashni qo‘llab-quvvatlamaydi, shuning uchun parol qo‘yib bo‘lmaydi.</p>;
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (mode !== "remove") {
      if (next.length < MIN_PASSPHRASE) return setError(`Parol kamida ${MIN_PASSPHRASE} ta belgidan iborat bo‘lsin.`);
      if (next !== repeat) return setError("Ikki parol bir xil emas.");
      if (!understood) return setError("Davom etishdan oldin ogohlantirishni belgilab qo‘y.");
    }
    setBusy(true);
    try {
      if (mode !== "set" && !(await journal.verifyPassphrase(current))) {
        setError("Hozirgi parol mos kelmadi.");
        return;
      }
      if (mode === "remove") {
        await journal.removePassphrase();
        onDone("Parol olib tashlandi. Kundalik endi shifrsiz saqlanadi.");
      } else {
        await journal.setPassphrase(next);
        onDone(mode === "set" ? "Parol qo‘yildi. Kundaliging endi shifrlangan." : "Parol o‘zgartirildi.");
      }
      reset();
    } catch {
      setError("Saqlab bo‘lmadi. Brauzer xotirasi to‘lgan bo‘lishi mumkin.");
    } finally {
      setBusy(false);
    }
  };

  if (mode === "idle") {
    return journal.isProtected ? (
      <div ref={idleRef} className="space-y-5">
        <p className="flex items-start gap-3">
          <Icon name="lock" size={18} className="mt-1 shrink-0 text-ink" />
          <span>
            Kundaliging parol bilan shifrlangan. Sahifani yangilasang yoki uzoq vaqt boshqa oynada bo‘lsang, u yana qulflanadi.
          </span>
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn btn-ghost" onClick={() => void journal.lock()}>
            <Icon name="lock" size={16} />
            Hozir qulflash
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => setMode("change")}>
            Parolni o‘zgartirish
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => setMode("remove")}>
            Parolni olib tashlash
          </button>
        </div>
      </div>
    ) : (
      <div ref={idleRef} className="space-y-5">
        <p>
          Parol qo‘ysang, kundalik shu brauzerning o‘zida AES-GCM usulida shifrlanadi. Kalit paroldan hosil qilinadi va hech qayerga
          yuborilmaydi. Qurilmangni boshqalar ham ishlatsa, bu foydali.
        </p>
        <button type="button" className="btn btn-ghost" onClick={() => setMode("set")}>
          <Icon name="lock" size={16} />
          Parol qo‘yish
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      {mode !== "set" && (
        <PassField id="pp-current" label="Hozirgi parol" value={current} onChange={setCurrent} autoComplete="current-password" autoFocus />
      )}
      {mode !== "remove" && (
        <>
          <PassField
            id="pp-new"
            label={mode === "change" ? "Yangi parol" : "Parol"}
            value={next}
            onChange={setNext}
            autoComplete="new-password"
            autoFocus={mode === "set"}
            hint={`Kamida ${MIN_PASSPHRASE} ta belgi. Bir nechta so‘zdan iborat ibora eslab qolishga oson va ishonchli.`}
          />
          <PassField id="pp-repeat" label="Parolni takrorla" value={repeat} onChange={setRepeat} autoComplete="new-password" />
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={understood} onChange={(e) => setUnderstood(e.target.checked)} className="mt-1 h-4 w-4 accent-[var(--ink)]" />
            <span>
              Parolni unutsam, yozuvlarimni tiklab bo‘lmasligini tushunaman. <span className="text-ink-3">Biz ham tiklay olmaymiz.</span>
            </span>
          </label>
        </>
      )}
      {mode === "remove" && <p>Parol olib tashlansa, yozuvlar shu qurilmada shifrsiz saqlanadi.</p>}
      <p role="alert" className="min-h-5 text-sm text-ink">
        {error}
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Biroz kut…" : mode === "set" ? "Parol qo‘yish" : mode === "change" ? "Parolni o‘zgartirish" : "Parolni olib tashlash"}
        </button>
        <button type="button" className="btn btn-quiet" onClick={reset} disabled={busy}>
          Bekor qilish
        </button>
      </div>
    </form>
  );
}

export function PassField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  autoFocus,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
  autoFocus?: boolean;
  hint?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="text-sm text-ink-2">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          spellCheck={false}
          autoCapitalize="off"
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="field pr-20 text-lg"
        />
        <button
          type="button"
          className="absolute top-1/2 right-0 -translate-y-1/2 px-2 py-1 text-xs text-ink-3 hover:text-ink"
          aria-pressed={show}
          onClick={() => setShow((s) => !s)}
        >
          {show ? "Yashirish" : "Ko‘rsatish"}
        </button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-xs text-ink-3">
          {hint}
        </p>
      )}
    </div>
  );
}
