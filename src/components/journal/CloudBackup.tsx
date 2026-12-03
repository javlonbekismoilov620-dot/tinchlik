"use client";

import { useEffect, useRef, useState, type ComponentType, type FormEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { KEYS, readJSON, writeJSON } from "@/lib/storage";
import { cloudConfigured, currentUser, deleteRemoteVault, downloadVault, onAuthChange, sendMagicLink, signOut, uploadVault } from "@/lib/journal/cloud";
import { formatFull } from "@/lib/journal/model";
import type { Journal } from "@/lib/journal/useJournal";
import { ConfirmAction } from "./parts";

type BlockProps = { title: string; children: ReactNode; id?: string };
type Account = { id: string; email?: string };

/**
 * Optional, end-to-end encrypted backup to the site owner's Supabase project.
 * Hidden entirely when Supabase is not configured.
 */
export function CloudBackup({ journal, Block }: { journal: Journal; Block: ComponentType<BlockProps> }) {
  if (!cloudConfigured) return null;
  return (
    <Block title="Hisobda zaxira" id="p-cloud">
      <CloudInner journal={journal} />
    </Block>
  );
}

function CloudInner({ journal }: { journal: Journal }) {
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  /** when the account's backup was last updated, tagged with the account it belongs to */
  const [remote, setRemote] = useState<{ owner: string; at: string | null } | null>(null);
  const [auto, setAuto] = useState(true);
  const firstRevision = useRef<number | null>(null);
  const { revision, isProtected, status, currentVault } = journal;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- stored preference, read after hydration
    setAuto(readJSON<boolean>(KEYS.journalBackupAuto, true) !== false);
    let unsub: (() => void) | undefined;
    let alive = true;
    const toAccount = (u: { id: string; email?: string } | null) => (u ? { id: u.id, email: u.email } : null);
    currentUser()
      .then((u) => alive && setAccount(toAccount(u)))
      .catch(() => alive && setAccount(null));
    onAuthChange((u) => alive && setAccount(toAccount(u)))
      .then((fn) => (alive ? (unsub = fn) : fn()))
      .catch(() => {});
    return () => {
      alive = false;
      unsub?.();
    };
  }, []);

  // what is already stored in the account
  useEffect(() => {
    if (!account) return;
    let alive = true;
    downloadVault(account.id)
      .then((r) => alive && setRemote({ owner: account.id, at: r?.updatedAt ?? null }))
      .catch(() => alive && setMessage("Zaxira haqida ma’lumot olib bo‘lmadi."));
    return () => {
      alive = false;
    };
  }, [account]);

  const remoteAt = account && remote?.owner === account.id ? remote.at : null;
  const setRemoteAt = (at: string | null) => account && setRemote({ owner: account.id, at });

  // automatic backup shortly after each change (only ever the encrypted vault)
  useEffect(() => {
    if (firstRevision.current === null) {
      firstRevision.current = revision;
      return;
    }
    if (!account || !auto || !isProtected || status !== "open") return;
    const t = setTimeout(async () => {
      try {
        const vault = await currentVault();
        if (!vault) return;
        await uploadVault(account.id, vault);
        setRemote({ owner: account.id, at: new Date().toISOString() });
      } catch {
        setMessage("Avtomatik zaxiralab bo‘lmadi. Internetni tekshir.");
      }
    }, 1500);
    return () => clearTimeout(t);
  }, [revision, account, auto, isProtected, status, currentVault]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setMessage("");
    try {
      await fn();
    } catch {
      setMessage("Amalni bajarib bo‘lmadi. Birozdan keyin yana urinib ko‘r.");
    } finally {
      setBusy(false);
    }
  };

  const requestLink = (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return setMessage("Elektron pochta manzilini tekshirib ko‘r.");
    void run(async () => {
      await sendMagicLink(value);
      setSent(true);
    });
  };

  const backupNow = () =>
    run(async () => {
      const vault = await journal.currentVault();
      if (!vault || !account) return;
      await uploadVault(account.id, vault);
      setRemoteAt(new Date().toISOString());
      setMessage("Zaxira yangilandi.");
    });

  const restore = () =>
    run(async () => {
      if (!account) return;
      const remote = await downloadVault(account.id);
      if (!remote) return setMessage("Hisobingda zaxira topilmadi.");
      await journal.restoreVault(remote.vault);
      setMessage("Zaxira tiklandi. Ochish uchun o‘sha zaxiraning parolini yoz.");
    });

  if (account === undefined) return <p className="text-sm text-ink-3">Tekshirilmoqda…</p>;

  if (!account) {
    return (
      <>
        <p>
          Xohlasang, elektron pochta orqali kirib, kundalikning <strong className="text-ink">shifrlangan</strong> nusxasini hisobingda
          saqlashing mumkin. Serverga faqat shifrlangan matn boradi — parolingni bilmasdan uni hech kim o‘qiy olmaydi.
        </p>
        {sent ? (
          <p className="flex items-start gap-3 text-ink" role="status">
            <Icon name="check" size={18} className="mt-1 shrink-0" />
            Pochtangga kirish havolasini yubordik. Uni shu brauzerda och.
          </p>
        ) : (
          <form onSubmit={requestLink} className="flex flex-col gap-4 sm:flex-row sm:items-end" noValidate>
            <div className="flex-1">
              <label htmlFor="cloud-email" className="text-sm text-ink-2">
                Elektron pochta
              </label>
              <input
                id="cloud-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field"
              />
            </div>
            <button type="submit" className="btn btn-ghost" disabled={busy}>
              Kirish havolasini olish
            </button>
          </form>
        )}
        <p role="status" className="min-h-5 text-sm text-ink">
          {message}
        </p>
      </>
    );
  }

  return (
    <>
      <p>
        <span className="text-ink">{account.email}</span> hisobi bilan kirgansan.{" "}
        {remoteAt ? `Oxirgi zaxira: ${formatFull(Date.parse(remoteAt))}.` : "Hisobingda hali zaxira yo‘q."}
      </p>

      {!journal.isProtected && (
        <p className="flex items-start gap-3">
          <Icon name="info" size={18} className="mt-1 shrink-0" />
          Zaxira faqat parol bilan shifrlangan kundalik uchun ishlaydi. Avval yuqorida parol qo‘y.
        </p>
      )}

      {journal.isProtected && (
        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={auto}
            onChange={(e) => {
              setAuto(e.target.checked);
              writeJSON(KEYS.journalBackupAuto, e.target.checked);
            }}
            className="h-4 w-4 accent-[var(--ink)]"
          />
          Har bir o‘zgarishdan keyin avtomatik zaxiralash
        </label>
      )}

      <div className="flex flex-wrap gap-3">
        {journal.isProtected && (
          <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => void backupNow()}>
            Hozir zaxiralash
          </button>
        )}
        {remoteAt && (
          <ConfirmAction
            label="Zaxiradan tiklash"
            question="Shu qurilmadagi kundalik zaxira bilan almashtirilsinmi?"
            confirmLabel="Ha, tiklash"
            className="btn btn-quiet"
            onConfirm={restore}
          />
        )}
        {remoteAt && (
          <ConfirmAction
            label="Zaxirani o‘chirish"
            question="Hisobingdagi zaxira o‘chirilsinmi?"
            className="btn btn-quiet"
            onConfirm={() =>
              run(async () => {
                await deleteRemoteVault(account.id);
                setRemoteAt(null);
                setMessage("Hisobingdagi zaxira o‘chirildi.");
              })
            }
          />
        )}
        <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => void run(signOut)}>
          Chiqish
        </button>
      </div>
      <p role="status" className="min-h-5 text-sm text-ink">
        {message}
      </p>
    </>
  );
}
