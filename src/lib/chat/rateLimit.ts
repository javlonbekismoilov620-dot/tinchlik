/**
 * Best-effort, in-memory rate limiting per client address.
 * Serverless instances do not share memory, so this is a gentle brake against
 * accidental loops and casual abuse — not a security boundary. For stronger
 * limits put a shared store or the platform firewall in front of the route.
 */

type Window = { limit: number; ms: number };

const WINDOWS: Window[] = [
  { limit: 8, ms: 60_000 },
  { limit: 60, ms: 60 * 60_000 },
];

const hits = new Map<string, number[]>();
let lastSweep = 0;

export function rateLimit(key: string, now = Date.now()): { ok: true } | { ok: false; retryAfter: number } {
  const longest = WINDOWS[WINDOWS.length - 1].ms;
  if (now - lastSweep > longest) {
    for (const [k, list] of hits) if (!list.length || now - list[list.length - 1] > longest) hits.delete(k);
    lastSweep = now;
  }
  const list = (hits.get(key) ?? []).filter((t) => now - t < longest);
  for (const w of WINDOWS) {
    const inWindow = list.filter((t) => now - t < w.ms);
    if (inWindow.length >= w.limit) {
      const retryAfter = Math.ceil((w.ms - (now - inWindow[0])) / 1000);
      hits.set(key, list);
      return { ok: false, retryAfter: Math.max(1, retryAfter) };
    }
  }
  list.push(now);
  hits.set(key, list);
  return { ok: true };
}

/** for tests */
export function resetRateLimit() {
  hits.clear();
  lastSweep = 0;
}
