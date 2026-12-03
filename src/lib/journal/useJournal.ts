"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { KEYS, readJSON, removeKey, writeJSON } from "@/lib/storage";
import { createVault, isVault, openVault, openWithKey, seal, WrongPassphraseError, type Vault } from "./crypto";
import { sanitizeEntries, type JournalEntry } from "./model";

/**
 * The journal lives in localStorage, either as plain JSON (`KEYS.journal`) or,
 * once a passphrase is set, only as an encrypted vault (`KEYS.journalVault`).
 * Never both: setting or removing the passphrase moves the data from one to the other.
 */

export type JournalStatus = "loading" | "open" | "locked";

type PlainStore = { v: 1; entries: JournalEntry[] };

function readVault(): Vault | null {
  const v = readJSON<unknown>(KEYS.journalVault, null);
  return isVault(v) ? v : null;
}

function readPlain(): JournalEntry[] {
  const raw = readJSON<PlainStore | JournalEntry[] | null>(KEYS.journal, null);
  if (!raw) return [];
  return sanitizeEntries(Array.isArray(raw) ? raw : raw.entries);
}

export function useJournal() {
  const [status, setStatus] = useState<JournalStatus>("loading");
  const [isProtected, setProtected] = useState(false);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [saveFailed, setSaveFailed] = useState(false);
  /** bumps after every successful write, so a backup can follow */
  const [revision, setRevision] = useState(0);

  const keyRef = useRef<CryptoKey | null>(null);
  const metaRef = useRef<Pick<Vault, "salt" | "iterations"> | null>(null);
  const entriesRef = useRef<JournalEntry[]>([]);
  const queue = useRef<Promise<void>>(Promise.resolve());

  const apply = useCallback((next: JournalEntry[]) => {
    entriesRef.current = next;
    setEntries(next);
  }, []);

  /** reads storage from scratch (first load and changes made in another tab) */
  const load = useCallback(async () => {
    const vault = readVault();
    if (vault) {
      setProtected(true);
      const key = keyRef.current;
      if (key && metaRef.current?.salt === vault.salt) {
        try {
          apply(sanitizeEntries(await openWithKey(key, vault)));
          setStatus("open");
          return;
        } catch {
          // fall through to locked
        }
      }
      keyRef.current = null;
      metaRef.current = null;
      apply([]);
      setStatus("locked");
      return;
    }
    keyRef.current = null;
    metaRef.current = null;
    setProtected(false);
    apply(readPlain());
    setStatus("open");
  }, [apply]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- storage is only readable in the browser
    void load();
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === KEYS.journal || e.key === KEYS.journalVault) void load();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [load]);

  /** writes in order; encryption is async, so saves are chained */
  const persist = useCallback((next: JournalEntry[]) => {
    apply(next);
    const key = keyRef.current;
    const meta = metaRef.current;
    queue.current = queue.current.then(async () => {
      let ok: boolean;
      if (key && meta) {
        try {
          ok = writeJSON(KEYS.journalVault, await seal(key, meta, next));
        } catch {
          ok = false;
        }
      } else {
        ok = writeJSON(KEYS.journal, { v: 1, entries: next } satisfies PlainStore);
      }
      setSaveFailed(!ok);
      if (ok) setRevision((r) => r + 1);
    });
    return queue.current;
  }, [apply]);

  const add = useCallback(
    (entry: Omit<JournalEntry, "id" | "createdAt" | "updatedAt">) => {
      const now = Date.now();
      const id = `j${now.toString(36)}${Math.random().toString(36).slice(2, 7)}`;
      const created: JournalEntry = { ...entry, id, createdAt: now, updatedAt: now };
      void persist([created, ...entriesRef.current]);
      return created;
    },
    [persist],
  );

  const update = useCallback(
    (id: string, patch: Partial<Pick<JournalEntry, "text" | "mood">>) => {
      void persist(entriesRef.current.map((e) => (e.id === id ? { ...e, ...patch, updatedAt: Date.now() } : e)));
    },
    [persist],
  );

  const remove = useCallback((id: string) => void persist(entriesRef.current.filter((e) => e.id !== id)), [persist]);

  /** removes every entry and the passphrase protection */
  const clearAll = useCallback(async () => {
    await queue.current;
    removeKey(KEYS.journal);
    removeKey(KEYS.journalVault);
    keyRef.current = null;
    metaRef.current = null;
    setProtected(false);
    apply([]);
    setStatus("open");
    setRevision((r) => r + 1);
  }, [apply]);

  const unlock = useCallback(
    async (passphrase: string) => {
      const vault = readVault();
      if (!vault) return load();
      const { value, key } = await openVault<unknown>(passphrase, vault);
      keyRef.current = key;
      metaRef.current = { salt: vault.salt, iterations: vault.iterations };
      apply(sanitizeEntries(value));
      setStatus("open");
    },
    [apply, load],
  );

  const lock = useCallback(async () => {
    await queue.current;
    if (!readVault()) return;
    keyRef.current = null;
    metaRef.current = null;
    apply([]);
    setStatus("locked");
  }, [apply]);

  /** sets (or changes) the passphrase: the journal is re-encrypted with a new salt */
  const setPassphrase = useCallback(
    async (passphrase: string) => {
      await queue.current;
      const { vault, key } = await createVault(passphrase, entriesRef.current);
      if (!writeJSON(KEYS.journalVault, vault)) throw new Error("storage_full");
      removeKey(KEYS.journal);
      keyRef.current = key;
      metaRef.current = { salt: vault.salt, iterations: vault.iterations };
      setProtected(true);
      setRevision((r) => r + 1);
    },
    [],
  );

  /** decrypts back to plain storage on this device */
  const removePassphrase = useCallback(async () => {
    await queue.current;
    if (!writeJSON(KEYS.journal, { v: 1, entries: entriesRef.current } satisfies PlainStore)) throw new Error("storage_full");
    removeKey(KEYS.journalVault);
    keyRef.current = null;
    metaRef.current = null;
    setProtected(false);
    setRevision((r) => r + 1);
  }, []);

  /** replaces this device's journal with a vault from a backup; it opens with that vault's passphrase */
  const restoreVault = useCallback(
    async (vault: Vault) => {
      await queue.current;
      if (!writeJSON(KEYS.journalVault, vault)) throw new Error("storage_full");
      removeKey(KEYS.journal);
      keyRef.current = null;
      metaRef.current = null;
      setProtected(true);
      apply([]);
      setStatus("locked");
    },
    [apply],
  );

  /** checks a passphrase against the stored vault without changing anything */
  const verifyPassphrase = useCallback(async (passphrase: string) => {
    const vault = readVault();
    if (!vault) return false;
    try {
      await openVault(passphrase, vault);
      return true;
    } catch {
      return false;
    }
  }, []);

  const currentVault = useCallback(async () => {
    await queue.current;
    return readVault();
  }, []);

  return {
    status,
    isProtected,
    entries,
    saveFailed,
    revision,
    add,
    update,
    remove,
    clearAll,
    unlock,
    lock,
    setPassphrase,
    removePassphrase,
    restoreVault,
    verifyPassphrase,
    currentVault,
  };
}

export type Journal = ReturnType<typeof useJournal>;
export { WrongPassphraseError };
