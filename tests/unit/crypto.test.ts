import { describe, expect, it } from "vitest";
import { createVault, isVault, openVault, openWithKey, seal, WrongPassphraseError } from "@/lib/journal/crypto";

// fewer rounds keep the suite fast; the production value is checked separately
const FAST = 100_000;

describe("journal encryption", () => {
  const entries = [{ id: "a", kind: "kun", text: "Bugun ichim tinch. O‘zimni yaxshi his qilyapman.", createdAt: 1, updatedAt: 1 }];

  it("round-trips with the right passphrase", async () => {
    const { vault } = await createVault("tinch tong", entries, FAST);
    const { value } = await openVault("tinch tong", vault);
    expect(value).toEqual(entries);
  });

  it("never stores the plain text", async () => {
    const { vault } = await createVault("tinch tong", entries, FAST);
    const raw = JSON.stringify(vault);
    expect(raw).not.toContain("tinch");
    expect(raw).not.toContain("Bugun");
    expect(isVault(vault)).toBe(true);
  });

  it("rejects a wrong passphrase", async () => {
    const { vault } = await createVault("tinch tong", entries, FAST);
    await expect(openVault("tinch tonG", vault)).rejects.toBeInstanceOf(WrongPassphraseError);
  });

  it("detects tampering", async () => {
    const { vault, key } = await createVault("tinch tong", entries, FAST);
    const bytes = atob(vault.data);
    const flipped = String.fromCharCode(bytes.charCodeAt(0) ^ 1) + bytes.slice(1);
    await expect(openWithKey(key, { ...vault, data: btoa(flipped) })).rejects.toBeInstanceOf(WrongPassphraseError);
  });

  it("uses a fresh IV for every save and keeps the salt", async () => {
    const { vault, key } = await createVault("tinch tong", entries, FAST);
    const again = await seal(key, vault, entries);
    expect(again.iv).not.toBe(vault.iv);
    expect(again.salt).toBe(vault.salt);
    expect(await openWithKey(key, again)).toEqual(entries);
  });

  it("treats composed and decomposed passphrases the same", async () => {
    const { vault } = await createVault("özbek", entries, FAST); // o + combining diaeresis
    await expect(openVault("özbek", vault)).resolves.toBeTruthy(); // precomposed ö
  });

  it("uses 310 000 PBKDF2 rounds by default", async () => {
    const { vault } = await createVault("x".repeat(8), []);
    expect(vault.iterations).toBe(310_000);
    expect(vault.kdf).toBe("PBKDF2-SHA256");
  });

  it("rejects malformed vaults", () => {
    expect(isVault(null)).toBe(false);
    expect(isVault({ v: 1, salt: "a", iv: "b", data: "c", iterations: 10 })).toBe(false);
    expect(isVault({ v: 2, salt: "a", iv: "b", data: "c", iterations: 310_000 })).toBe(false);
  });
});
