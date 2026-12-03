-- SUKUN — optional account backup for the private journal.
--
-- Only an encrypted "vault" is stored: the journal is encrypted in the browser
-- (AES-GCM, key derived from the visitor's passphrase with PBKDF2-SHA256) before it
-- is uploaded. The database never sees the passphrase or the plain text.
--
-- Run this once in the Supabase SQL editor (or with `supabase db push`).

create table if not exists public.journal_vaults (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  vault      jsonb not null,
  updated_at timestamptz not null default now(),
  -- an encrypted journal of a few thousand pages stays well under this
  constraint journal_vaults_size check (pg_column_size(vault) < 5 * 1024 * 1024),
  constraint journal_vaults_shape check (
    vault ? 'salt' and vault ? 'iv' and vault ? 'data' and vault ? 'iterations'
  )
);

alter table public.journal_vaults enable row level security;

-- Each person can see and change only their own row.
drop policy if exists "journal_vaults_select_own" on public.journal_vaults;
create policy "journal_vaults_select_own" on public.journal_vaults
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "journal_vaults_insert_own" on public.journal_vaults;
create policy "journal_vaults_insert_own" on public.journal_vaults
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "journal_vaults_update_own" on public.journal_vaults;
create policy "journal_vaults_update_own" on public.journal_vaults
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "journal_vaults_delete_own" on public.journal_vaults;
create policy "journal_vaults_delete_own" on public.journal_vaults
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Nobody without a session may touch the table.
revoke all on public.journal_vaults from anon;
grant select, insert, update, delete on public.journal_vaults to authenticated;
