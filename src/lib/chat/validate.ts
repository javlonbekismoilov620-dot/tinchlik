/** Shared limits and input validation for the Ko‘ngildosh chat (used by the API route and the client). */

export const MAX_MESSAGE_CHARS = 2000;
/** how many recent turns are sent to the model */
export const MAX_HISTORY = 24;
export const MAX_TOTAL_CHARS = 24_000;

export type ChatRole = "user" | "assistant";
export type ChatTurn = { role: ChatRole; content: string };

export type ValidationResult =
  | { ok: true; messages: ChatTurn[] }
  | { ok: false; status: 400 | 413; error: "invalid" | "empty" | "too_long" };

/** strip control characters (keep newlines and tabs) and trim */
export function cleanText(input: string) {
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

/**
 * Accepts `{ messages: [{ role, content }] }`, keeps the most recent turns,
 * merges consecutive turns from the same side, makes sure the conversation
 * starts and ends with the visitor.
 */
export function validateChatBody(body: unknown): ValidationResult {
  if (!body || typeof body !== "object" || !Array.isArray((body as { messages?: unknown }).messages)) {
    return { ok: false, status: 400, error: "invalid" };
  }
  const raw = (body as { messages: unknown[] }).messages;
  if (raw.length === 0 || raw.length > 200) return { ok: false, status: 400, error: "invalid" };

  const turns: ChatTurn[] = [];
  for (const m of raw) {
    if (!m || typeof m !== "object") return { ok: false, status: 400, error: "invalid" };
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") {
      return { ok: false, status: 400, error: "invalid" };
    }
    if (content.length > MAX_MESSAGE_CHARS * 2) return { ok: false, status: 413, error: "too_long" };
    const text = cleanText(content);
    if (!text) continue;
    const last = turns[turns.length - 1];
    if (last && last.role === role) last.content += `\n\n${text}`;
    else turns.push({ role, content: text });
  }

  const latest = turns[turns.length - 1];
  if (!latest || latest.role !== "user") return { ok: false, status: 400, error: "empty" };
  if (latest.content.length > MAX_MESSAGE_CHARS) return { ok: false, status: 413, error: "too_long" };

  // keep the most recent part of the conversation within both limits
  let recent = turns.slice(-MAX_HISTORY);
  let total = recent.reduce((n, t) => n + t.content.length, 0);
  while (recent.length > 1 && total > MAX_TOTAL_CHARS) {
    total -= recent[0].content.length;
    recent = recent.slice(1);
  }
  while (recent.length && recent[0].role !== "user") recent = recent.slice(1);
  if (!recent.length) return { ok: false, status: 400, error: "empty" };

  return { ok: true, messages: recent };
}
