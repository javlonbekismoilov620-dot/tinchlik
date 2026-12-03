/**
 * Safe wrappers around Web Storage. Every call is guarded: private windows,
 * blocked site data or a full quota must never break the experience.
 */

export const KEYS = {
  theme: "sukun:theme",
  motion: "sukun:motion",
  volume: "sukun:volume",
  layerVolumes: "sukun:layer-volumes",
  saved: "sukun:saved:v1",
  journal: "sukun:journal:v1",
  journalVault: "sukun:journal-vault:v1",
  journalBackupAuto: "sukun:journal-backup-auto",
  chat: "sukun:chat:v1",
  chatPersist: "sukun:chat-persist",
  breathing: "sukun:breathing",
  environment: "sukun:environment",
} as const;

type Area = "local" | "session";

function area(kind: Area): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function readJSON<T>(key: string, fallback: T, kind: Area = "local"): T {
  try {
    const raw = area(kind)?.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown, kind: Area = "local"): boolean {
  try {
    area(kind)?.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function readString(key: string, kind: Area = "local"): string | null {
  try {
    return area(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function writeString(key: string, value: string, kind: Area = "local"): boolean {
  try {
    area(kind)?.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string, kind: Area = "local"): void {
  try {
    area(kind)?.removeItem(key);
  } catch {
    /* ignore */
  }
}
