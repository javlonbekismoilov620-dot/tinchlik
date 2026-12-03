"use client";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import { isVault, type Vault } from "./crypto";

/**
 * Optional account backup through Supabase (magic-link sign-in).
 *
 * Only the encrypted vault is ever uploaded: the journal must have a passphrase
 * before a backup is possible, so the database holds ciphertext it cannot read.
 * Row Level Security limits each row to its owner (see supabase/schema.sql).
 *
 * When NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are not set, the
 * feature is hidden and the Supabase library is never downloaded.
 */

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

export const cloudConfigured = Boolean(URL_ && ANON);

const TABLE = "journal_vaults";

let clientPromise: Promise<SupabaseClient> | null = null;

function client() {
  if (!cloudConfigured) throw new Error("not_configured");
  clientPromise ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(URL_, ANON, {
      auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    }),
  );
  return clientPromise;
}

export async function currentUser(): Promise<User | null> {
  const sb = await client();
  const { data } = await sb.auth.getSession();
  return data.session?.user ?? null;
}

export async function onAuthChange(cb: (user: User | null) => void) {
  const sb = await client();
  const { data } = sb.auth.onAuthStateChange((_event, session) => cb(session?.user ?? null));
  return () => data.subscription.unsubscribe();
}

export async function sendMagicLink(email: string) {
  const sb = await client();
  const { error } = await sb.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${window.location.origin}/kundalik`, shouldCreateUser: true },
  });
  if (error) throw error;
}

export async function signOut() {
  const sb = await client();
  await sb.auth.signOut();
}

export async function uploadVault(userId: string, vault: Vault) {
  const sb = await client();
  const { error } = await sb.from(TABLE).upsert({ user_id: userId, vault, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) throw error;
}

export async function downloadVault(userId: string): Promise<{ vault: Vault; updatedAt: string } | null> {
  const sb = await client();
  const { data, error } = await sb.from(TABLE).select("vault, updated_at").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  if (!data || !isVault(data.vault)) return null;
  return { vault: data.vault, updatedAt: data.updated_at as string };
}

export async function deleteRemoteVault(userId: string) {
  const sb = await client();
  const { error } = await sb.from(TABLE).delete().eq("user_id", userId);
  if (error) throw error;
}
