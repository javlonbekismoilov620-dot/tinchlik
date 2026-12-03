import { describe, expect, it } from "vitest";
import { MOODS, matchesQuery, sanitizeEntries, toPlainText, type JournalEntry } from "@/lib/journal/model";

const entry = (over: Partial<JournalEntry> = {}): JournalEntry => ({
  id: "e1",
  kind: "kun",
  text: "Ertalabki choy va derazadagi yomg‘ir.",
  mood: "xotirjam",
  createdAt: Date.UTC(2026, 11, 3, 8, 0),
  updatedAt: Date.UTC(2026, 11, 3, 8, 0),
  ...over,
});

describe("journal model", () => {
  it("has exactly the six moods, none ranked", () => {
    expect(MOODS.map((m) => m.name)).toEqual(["Xotirjam", "Quvonchli", "Charchagan", "Bezovta", "G‘amgin", "Umidvor"]);
    for (const m of MOODS) expect(Object.keys(m).sort()).toEqual(["id", "name", "tone"]);
  });

  it("keeps valid entries and drops broken ones", () => {
    const out = sanitizeEntries([
      entry(),
      entry({ id: "e1" }), // duplicate id
      { id: "e2", kind: "nope", text: "x", createdAt: 1, updatedAt: 1 },
      { id: "e3", kind: "lahza", text: "   ", createdAt: 1, updatedAt: 1 },
      { id: "e4", kind: "lahza", text: "Kuz barglari", mood: "baxtsiz", createdAt: 5, updatedAt: 5 },
      null,
      "text",
    ]);
    expect(out.map((e) => e.id)).toEqual(["e1", "e4"]);
    expect(out[1].mood).toBeUndefined();
    expect(sanitizeEntries({ not: "an array" })).toEqual([]);
  });

  it("searches without caring about apostrophe style or case", () => {
    const e = entry();
    expect(matchesQuery(e, "yomg'ir")).toBe(true);
    expect(matchesQuery(e, "YOMGʻIR")).toBe(true);
    expect(matchesQuery(e, "choy xotirjam")).toBe(true);
    expect(matchesQuery(e, "qahva")).toBe(false);
    expect(matchesQuery(e, "  ")).toBe(true);
  });

  it("exports readable text", () => {
    const txt = toPlainText([entry({ prompt: "Bugun seni nima yengillashtirdi?" })]);
    expect(txt).toContain("SUKUN — Ichki kundaligim");
    expect(txt).toContain("Kun sahifasi · Xotirjam");
    expect(txt).toContain("Bugun seni nima yengillashtirdi?");
    expect(txt).toContain("Ertalabki choy");
  });
});
