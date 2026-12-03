import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { JOURNAL_PROMPTS, REFLECTIONS, REFLECTION_CATEGORIES } from "@/content/reflections";
import { SPIRITUAL_REFLECTIONS, SPIRITUAL_TEXTS } from "@/content/spiritual";

const ARABIC = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;

describe("reflections", () => {
  it("has seven categories, each with content", () => {
    expect(REFLECTION_CATEGORIES).toHaveLength(7);
    for (const c of REFLECTION_CATEGORIES) expect(REFLECTIONS.filter((r) => r.category === c.id).length).toBeGreaterThanOrEqual(5);
  });

  it("uses unique ids", () => {
    const ids = [...REFLECTIONS.map((r) => r.id), ...SPIRITUAL_TEXTS.map((t) => t.id), ...SPIRITUAL_REFLECTIONS.map((r) => r.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has journal prompts", () => {
    expect(JOURNAL_PROMPTS.length).toBeGreaterThanOrEqual(7);
  });
});

describe("Qur’an verses, duas and hadith", () => {
  it.each(SPIRITUAL_TEXTS.map((t) => [t.id, t] as const))("%s has Arabic text, a meaning and a source", (_id, t) => {
    expect(t.arabic).toMatch(ARABIC);
    expect(t.meaning.length).toBeGreaterThan(20);
    expect(t.meaning).not.toMatch(ARABIC);
    expect(t.source.trim().length).toBeGreaterThan(5);
    if (t.kind === "oyat") expect(t.source).toMatch(/surasi/);
    if (t.kind === "hadis") expect(t.source).toMatch(/Buxoriy|Muslim|Termiziy|Abu Dovud|Ibn Moja|Nasoiy|Ahmad/);
    if (t.transliteration) expect(t.transliteration).not.toMatch(ARABIC);
  });
});

/** All user-facing Uzbek text should use the proper o‘ / g‘ (U+2018) and tutuq belgisi ’ (U+2019). */
describe("Uzbek orthography", () => {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(tsx?|mdx?)$/.test(name)) files.push(p);
    }
  };
  walk(join(process.cwd(), "src"));

  it("never writes o' or g' with an ASCII apostrophe inside quoted UI text", () => {
    const offenders: string[] = [];
    for (const file of files) {
      if (file.includes(`${join("lib", "chat")}`)) continue; // detection patterns normalise apostrophes on purpose
      const lines = readFileSync(file, "utf8").split("\n");
      lines.forEach((line, i) => {
        if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
        // Uzbek words such as "o'zim" or "bog'" written with a plain apostrophe
        if (/[A-Za-z]*[oOgG]'[a-z]/.test(line.replace(/'[^']*'/g, (m) => (/[oOgG]'[a-z]/.test(m) ? m : "''")))) {
          const inText = /"[^"]*[oOgG]'[a-z][^"]*"|>[^<]*[oOgG]'[a-z][^<]*</.test(line);
          if (inText) offenders.push(`${file.replace(process.cwd(), "")}:${i + 1}: ${line.trim().slice(0, 90)}`);
        }
      });
    }
    expect(offenders).toEqual([]);
  });

  it("uses the modifier-letter apostrophe ʻ nowhere (the site standard is ‘ and ’)", () => {
    const offenders = files.filter((f) => !f.includes(join("lib", "chat")) && !f.includes(join("lib", "journal")) && readFileSync(f, "utf8").includes("ʻ"));
    expect(offenders).toEqual([]);
  });
});
