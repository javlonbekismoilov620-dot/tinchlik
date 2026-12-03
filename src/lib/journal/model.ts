/** Journal data model. Moods are deliberately unordered: no mood is "better" than another. */

export type MoodId = "xotirjam" | "quvonchli" | "charchagan" | "bezovta" | "gamgin" | "umidvor";
export type EntryKind = "kun" | "eslatma" | "lahza";

export type JournalEntry = {
  id: string;
  kind: EntryKind;
  text: string;
  mood?: MoodId;
  /** the gentle question the entry answered, if any */
  prompt?: string;
  createdAt: number;
  updatedAt: number;
};

export const MOODS: Array<{ id: MoodId; name: string; tone: string }> = [
  { id: "xotirjam", name: "Xotirjam", tone: "var(--mood-xotirjam)" },
  { id: "quvonchli", name: "Quvonchli", tone: "var(--mood-quvonchli)" },
  { id: "charchagan", name: "Charchagan", tone: "var(--mood-charchagan)" },
  { id: "bezovta", name: "Bezovta", tone: "var(--mood-bezovta)" },
  { id: "gamgin", name: "G‘amgin", tone: "var(--mood-gamgin)" },
  { id: "umidvor", name: "Umidvor", tone: "var(--mood-umidvor)" },
];

export const MOOD_BY_ID = Object.fromEntries(MOODS.map((m) => [m.id, m])) as Record<MoodId, (typeof MOODS)[number]>;

export const KINDS: Array<{ id: EntryKind; name: string; hint: string; placeholder: string }> = [
  { id: "kun", name: "Kun sahifasi", hint: "Bugungi kun haqida bir necha satr", placeholder: "Shoshilmasdan yoz…" },
  { id: "eslatma", name: "Erkin yozuv", hint: "Ichingdagi har qanday fikr", placeholder: "Ko‘nglingdagini shu yerga qo‘y…" },
  { id: "lahza", name: "Sokin lahza", hint: "Senga tinchlik bergan kichik bir lahza", placeholder: "Masalan: ertalabki choy, derazadagi yomg‘ir…" },
];

export const KIND_NAME = Object.fromEntries(KINDS.map((k) => [k.id, k.name])) as Record<EntryKind, string>;

export const MAX_ENTRY_CHARS = 20_000;

const MOOD_IDS = new Set<string>(MOODS.map((m) => m.id));
const KIND_IDS = new Set<string>(KINDS.map((k) => k.id));

/** Keeps only well-formed entries (storage can be edited by hand or come from an older version). */
export function sanitizeEntries(input: unknown): JournalEntry[] {
  if (!Array.isArray(input)) return [];
  const out: JournalEntry[] = [];
  const seen = new Set<string>();
  for (const raw of input) {
    if (!raw || typeof raw !== "object") continue;
    const e = raw as Record<string, unknown>;
    if (typeof e.id !== "string" || seen.has(e.id)) continue;
    if (typeof e.text !== "string" || !e.text.trim()) continue;
    if (typeof e.kind !== "string" || !KIND_IDS.has(e.kind)) continue;
    const createdAt = typeof e.createdAt === "number" && Number.isFinite(e.createdAt) ? e.createdAt : 0;
    const updatedAt = typeof e.updatedAt === "number" && Number.isFinite(e.updatedAt) ? e.updatedAt : createdAt;
    seen.add(e.id);
    out.push({
      id: e.id,
      kind: e.kind as EntryKind,
      text: e.text.slice(0, MAX_ENTRY_CHARS),
      mood: typeof e.mood === "string" && MOOD_IDS.has(e.mood) ? (e.mood as MoodId) : undefined,
      prompt: typeof e.prompt === "string" && e.prompt ? e.prompt.slice(0, 300) : undefined,
      createdAt,
      updatedAt,
    });
  }
  return out.sort((a, b) => b.createdAt - a.createdAt);
}

/** Case- and apostrophe-insensitive search across text, prompt, mood and kind. */
export function matchesQuery(entry: JournalEntry, query: string) {
  const q = normalize(query);
  if (!q) return true;
  const hay = normalize([entry.text, entry.prompt ?? "", entry.mood ? MOOD_BY_ID[entry.mood].name : "", KIND_NAME[entry.kind]].join(" "));
  return q.split(/\s+/).every((word) => hay.includes(word));
}

function normalize(s: string) {
  return s
    .normalize("NFC")
    .toLowerCase()
    .replace(/[‘’ʻʼ`´']/g, "'")
    .trim();
}

const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];

export function formatDay(ts: number) {
  const d = new Date(ts);
  return `${d.getDate()}-${MONTHS[d.getMonth()]}`;
}

export function formatTime(ts: number) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function formatMonth(ts: number) {
  const d = new Date(ts);
  const m = MONTHS[d.getMonth()];
  return `${m[0].toUpperCase()}${m.slice(1)}, ${d.getFullYear()}`;
}

export function formatFull(ts: number) {
  const d = new Date(ts);
  return `${d.getFullYear()}-yil ${formatDay(ts)}, ${formatTime(ts)}`;
}

export function monthKey(ts: number) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()}`;
}

/** Plain-text export, readable without SUKUN. */
export function toPlainText(entries: JournalEntry[]) {
  const lines = ["SUKUN — Ichki kundaligim", ""];
  for (const e of [...entries].sort((a, b) => a.createdAt - b.createdAt)) {
    lines.push(`— ${formatFull(e.createdAt)} · ${KIND_NAME[e.kind]}${e.mood ? ` · ${MOOD_BY_ID[e.mood].name}` : ""}`);
    if (e.prompt) lines.push(e.prompt);
    lines.push(e.text, "");
  }
  return lines.join("\n");
}
