import { beforeEach, describe, expect, it } from "vitest";
import { detectCrisis } from "@/lib/chat/crisis";
import { rateLimit, resetRateLimit } from "@/lib/chat/rateLimit";
import { MAX_HISTORY, MAX_MESSAGE_CHARS, validateChatBody } from "@/lib/chat/validate";

describe("validateChatBody", () => {
  it("accepts a simple conversation", () => {
    const r = validateChatBody({ messages: [{ role: "user", content: " Salom " }] });
    expect(r).toEqual({ ok: true, messages: [{ role: "user", content: "Salom" }] });
  });

  it("rejects malformed input", () => {
    expect(validateChatBody(null)).toMatchObject({ ok: false, status: 400 });
    expect(validateChatBody({ messages: "x" })).toMatchObject({ ok: false, status: 400 });
    expect(validateChatBody({ messages: [{ role: "system", content: "x" }] })).toMatchObject({ ok: false, error: "invalid" });
    expect(validateChatBody({ messages: [{ role: "user", content: 5 }] })).toMatchObject({ ok: false, error: "invalid" });
  });

  it("requires the last turn to come from the visitor", () => {
    const r = validateChatBody({ messages: [{ role: "user", content: "a" }, { role: "assistant", content: "b" }] });
    expect(r).toMatchObject({ ok: false, error: "empty" });
  });

  it("limits message length", () => {
    const r = validateChatBody({ messages: [{ role: "user", content: "a".repeat(MAX_MESSAGE_CHARS + 1) }] });
    expect(r).toMatchObject({ ok: false, status: 413, error: "too_long" });
  });

  it("merges consecutive turns and strips control characters", () => {
    const r = validateChatBody({
      messages: [
        { role: "user", content: "birinchi" },
        { role: "user", content: "ikkinchi\u0007" },
      ],
    });
    expect(r).toEqual({ ok: true, messages: [{ role: "user", content: "birinchi\n\nikkinchi" }] });
  });

  it("keeps only recent history and always starts with the visitor", () => {
    const messages = Array.from({ length: 60 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `m${i}` }));
    messages.push({ role: "user", content: "oxirgi" });
    const r = validateChatBody({ messages });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.messages.length).toBeLessThanOrEqual(MAX_HISTORY);
      expect(r.messages[0].role).toBe("user");
      expect(r.messages.at(-1)?.content).toContain("oxirgi");
    }
  });
});

describe("detectCrisis", () => {
  it.each([
    "Ba’zan o‘lgim keladi",
    "o'zimni o'ldirmoqchiman",
    "ozimni oldirmoqchiman",
    "Yashagim kelmayapti",
    "hayotdan charchadim",
    "o‘zimga zarar yetkazgim keladi",
    "Ўзимни ўлдиргим келяпти",
    "я не хочу больше жить",
    "I want to die",
  ])("notices: %s", (text) => {
    expect(detectCrisis(text)).toBe(true);
  });

  it.each(["Non olgim keladi", "Bugun juda charchadim", "Kitob olmoqchiman", "Uyquim kelmayapti", "o‘lguday kulib yubordim"])(
    "stays quiet for everyday words: %s",
    (text) => {
      expect(detectCrisis(text)).toBe(false);
    },
  );
});

describe("rateLimit", () => {
  beforeEach(() => resetRateLimit());

  it("allows 8 messages a minute, then asks to wait", () => {
    const t = 1_000_000;
    for (let i = 0; i < 8; i++) expect(rateLimit("ip", t + i).ok).toBe(true);
    const blocked = rateLimit("ip", t + 9);
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.retryAfter).toBeGreaterThan(0);
    expect(rateLimit("ip", t + 61_000).ok).toBe(true);
    expect(rateLimit("other", t + 9).ok).toBe(true);
  });

  it("caps the hour at 60", () => {
    let t = 5_000_000;
    let allowed = 0;
    for (let i = 0; i < 80; i++) {
      t += 8_000;
      if (rateLimit("ip", t).ok) allowed++;
    }
    expect(allowed).toBe(60);
  });
});
