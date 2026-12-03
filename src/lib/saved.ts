"use client";

import { useCallback, useSyncExternalStore } from "react";
import { KEYS, readJSON, writeJSON } from "./storage";

/** Saved reflections ("Saqlanganlar"), kept only on this device. */

export type SavedItem = { id: string; savedAt: number };

const listeners = new Set<() => void>();
let cache: SavedItem[] | null = null;
const EMPTY: SavedItem[] = [];

function read(): SavedItem[] {
  if (cache) return cache;
  const value = readJSON<SavedItem[]>(KEYS.saved, []);
  cache = Array.isArray(value) ? value.filter((v) => v && typeof v.id === "string") : [];
  return cache;
}

function write(next: SavedItem[]) {
  cache = next;
  writeJSON(KEYS.saved, next);
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEYS.saved) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSaved() {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  const isSaved = useCallback((id: string) => items.some((i) => i.id === id), [items]);
  const toggle = useCallback((id: string) => {
    const current = read();
    if (current.some((i) => i.id === id)) write(current.filter((i) => i.id !== id));
    else write([{ id, savedAt: Date.now() }, ...current]);
  }, []);
  const remove = useCallback((id: string) => write(read().filter((i) => i.id !== id)), []);
  const clear = useCallback(() => write([]), []);
  return { items, isSaved, toggle, remove, clear };
}
