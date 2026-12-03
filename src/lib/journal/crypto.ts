/**
 * Passphrase protection for the journal, done entirely in the browser with Web Crypto.
 *
 *   passphrase ──PBKDF2-SHA256 (310 000 rounds, random 16-byte salt)──▶ AES-GCM 256 key
 *   entries (JSON) ──AES-GCM (fresh 12-byte IV on every save)──▶ ciphertext
 *
 * The passphrase and the derived key are never stored or sent anywhere. The key is
 * created as non-extractable and lives only in memory while the journal is open.
 * A forgotten passphrase cannot be recovered.
 */

export const PBKDF2_ITERATIONS = 310_000;
export const MIN_PASSPHRASE = 6;

export type Vault = {
  v: 1;
  kdf: "PBKDF2-SHA256";
  iterations: number;
  salt: string;
  iv: string;
  data: string;
};

export class WrongPassphraseError extends Error {
  constructor() {
    super("wrong_passphrase");
    this.name = "WrongPassphraseError";
  }
}

const subtle = () => {
  const s = globalThis.crypto?.subtle;
  if (!s) throw new Error("webcrypto_unavailable");
  return s;
};

export function cryptoAvailable() {
  return typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.subtle !== "undefined";
}

function toBase64(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

function fromBase64(b64: string) {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

function randomBytes(n: number) {
  return globalThis.crypto.getRandomValues(new Uint8Array(n));
}

export async function deriveKey(passphrase: string, salt: Uint8Array, iterations = PBKDF2_ITERATIONS): Promise<CryptoKey> {
  const material = await subtle().importKey("raw", new TextEncoder().encode(passphrase.normalize("NFC")), "PBKDF2", false, ["deriveKey"]);
  return subtle().deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

/** Encrypts `value` with an existing key, keeping the vault's salt and iteration count. */
export async function seal(key: CryptoKey, meta: Pick<Vault, "salt" | "iterations">, value: unknown): Promise<Vault> {
  const iv = randomBytes(12);
  const plain = new TextEncoder().encode(JSON.stringify(value));
  const cipher = new Uint8Array(await subtle().encrypt({ name: "AES-GCM", iv: iv as BufferSource }, key, plain));
  return { v: 1, kdf: "PBKDF2-SHA256", iterations: meta.iterations, salt: meta.salt, iv: toBase64(iv), data: toBase64(cipher) };
}

/** Creates a new vault (new salt) for `value`, returning the vault and the in-memory key. */
export async function createVault(passphrase: string, value: unknown, iterations = PBKDF2_ITERATIONS) {
  const salt = randomBytes(16);
  const key = await deriveKey(passphrase, salt, iterations);
  const vault = await seal(key, { salt: toBase64(salt), iterations }, value);
  return { vault, key };
}

/** Decrypts with a key that is already open. Throws WrongPassphraseError if the data does not authenticate. */
export async function openWithKey<T>(key: CryptoKey, vault: Vault): Promise<T> {
  try {
    const plain = await subtle().decrypt({ name: "AES-GCM", iv: fromBase64(vault.iv) as BufferSource }, key, fromBase64(vault.data) as BufferSource);
    return JSON.parse(new TextDecoder().decode(plain)) as T;
  } catch {
    throw new WrongPassphraseError();
  }
}

export async function openVault<T>(passphrase: string, vault: Vault): Promise<{ value: T; key: CryptoKey }> {
  const key = await deriveKey(passphrase, fromBase64(vault.salt), vault.iterations);
  const value = await openWithKey<T>(key, vault);
  return { value, key };
}

export function isVault(x: unknown): x is Vault {
  if (!x || typeof x !== "object") return false;
  const v = x as Record<string, unknown>;
  return (
    v.v === 1 &&
    typeof v.salt === "string" &&
    typeof v.iv === "string" &&
    typeof v.data === "string" &&
    typeof v.iterations === "number" &&
    Number.isInteger(v.iterations) &&
    v.iterations >= 100_000 &&
    v.iterations <= 5_000_000
  );
}
