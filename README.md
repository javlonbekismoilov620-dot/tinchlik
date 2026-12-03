# SUKUN — Ko‘ngilga taskin, qalbga osoyishtalik

SUKUN is a quiet, Uzbek-language (Latin script) website for emotional rest: a place to breathe slowly, listen to nature,
read a kind sentence and write privately. It is not a medical service and does not replace a psychologist or doctor.

> *Ba’zan shunchaki tinchlik kerak.* — Sometimes you just need a little peace.

**Live:** [tinchlik.vercel.app](https://tinchlik.vercel.app)

| Page | Path | What it does |
| --- | --- | --- |
| Bosh sahifa | `/` | Living mountain-lake scene, “Bir oz tinchlanish” and a distraction-free “Shunchaki qolish” mode |
| Tinchlanish | `/tinchlanish` | Breathing orb (4 · 2 · 6), 1 / 3 / 5-minute sessions, five environments with ambient sound |
| Tovushlar | `/tovushlar` | Seven generative nature sounds, mixing, per-sound and master volume, sleep timer, visualiser |
| Taskin | `/taskin` | Seven categories of short reflections, a typography-first reading room, saving and sharing |
| Qalbga yaqin | `/qalbga-yaqin` | Qur’an verses, duas and hadith in Arabic with transliteration, meaning and exact source |
| Ko‘ngildosh | `/kongildosh` | An AI listening companion (Claude) with crisis guidance and privacy controls |
| Ichki kundaligim | `/kundalik` | Private journal: day pages, free notes, peaceful moments, six unranked moods, optional encryption |
| SUKUN haqida · Maxfiylik | `/haqida` · `/maxfiylik` | About the project and the privacy policy, in plain Uzbek |

## Principles

- **Privacy first.** No analytics, no ads, no tracking cookies. Journal, saved texts and preferences stay in the visitor’s
  browser. Mood data is never used for advertising or profiling.
- **Honest about what it is.** Ko‘ngildosh says it is an AI, never diagnoses, never claims to be a therapist, avoids
  creating dependency or romance, and points to real people and emergency services when someone may be in danger.
- **Faith texts are sourced, never invented.** Every verse and hadith carries its exact reference; SUKUN’s own words are
  labelled as such.
- **Calm by design.** Nothing autoplays. Motion is slow and respects “reduce motion”. Everything works with a keyboard and a
  screen reader.

## Stack

- Next.js 16.5 (App Router, Turbopack, Cache Components, Partial Prefetching), React 19.3, TypeScript
- Tailwind CSS v4, Motion (`motion/react`)
- Web Audio API for all sound (synthesised live — no audio files to license)
- Anthropic TypeScript SDK on the server for Ko‘ngildosh
- Web Crypto (AES-GCM + PBKDF2) for the journal passphrase
- Optional Supabase (magic-link sign-in) for an end-to-end encrypted journal backup
- Vitest for unit tests, Playwright for end-to-end tests

## Getting started

Requirements: Node.js 22 or newer, npm.

```bash
npm install
cp .env.example .env.local      # then fill in what you need (everything is optional)
npm run dev                     # http://localhost:3000
```

The whole site works without any keys. Without `ANTHROPIC_API_KEY`, Ko‘ngildosh shows a calm “not set up yet” screen with
other ways to rest and the emergency numbers. Without Supabase, the journal is device-only and the backup section is hidden.

### Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | build | Public URL for canonical links, sitemap, robots and share images. Defaults to `https://sukun.vercel.app`. |
| `ANTHROPIC_API_KEY` | server only | Enables Ko‘ngildosh. Never sent to the browser. |
| `ANTHROPIC_MODEL` | server only | Optional. Default `claude-opus-5-5`. |
| `ANTHROPIC_EFFORT` | server only | Optional. `low` (default) · `medium` · `high` · `xhigh` · `max`. |
| `NEXT_PUBLIC_SUPABASE_URL` | build | Optional. Enables encrypted journal backup. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | build | Optional. The project’s public anon key (safe in the browser; access is limited by RLS). |

`NEXT_PUBLIC_*` values are inlined at build time, so redeploy after changing them.

## Ko‘ngildosh (AI companion)

- `src/app/api/chat/route.ts` validates the conversation, applies a per-IP rate limit (8 messages a minute, 60 an hour),
  and streams Claude’s reply to the browser as newline-delimited JSON. The API key stays on the server and message
  contents are never logged.
- The behaviour lives in `src/lib/chat/systemPrompt.ts`: Uzbek Latin with correct ‘ and ’, short replies, no diagnosis or
  medication advice, no romance, no quoting the Qur’an or hadith from memory, and a safety section for crisis moments.
- Requests use the Messages API with `output_config.effort` (default `low` for short, quick replies), automatic prompt caching,
  and the `server-side-fallback-2026-07-01` beta so a declined request is retried on Anthropic’s recommended fallback model.
  If a reply is still declined, the visitor sees a gentle note with the emergency number instead of an error.
- `src/lib/chat/crisis.ts` looks for signs of suicidal thoughts or danger in Uzbek (Latin and Cyrillic), Russian and English.
  It never blocks the conversation; it shows a support card with **112** and **103**.
- History stays in the browser tab (`sessionStorage`) unless the visitor chooses “Shu qurilmada saqlash”, and can be deleted
  with one button.
- The in-memory rate limit is per server instance. On Vercel, add a Firewall rate-limit rule for `/api/chat` if you need a
  hard limit.

## Ichki kundaligim (journal) and privacy

- Entries are stored in `localStorage` (`sukun:journal:v1`).
- With a passphrase, the journal is encrypted in the browser: PBKDF2-SHA256 (310 000 rounds, random salt) derives a
  non-extractable AES-GCM-256 key, and every save uses a fresh IV. Only the encrypted vault is stored
  (`sukun:journal-vault:v1`); the passphrase and key are never stored or sent. A forgotten passphrase cannot be recovered —
  the UI says so and asks for confirmation. The journal locks again after a reload or 10 minutes away.
- Visitors can search, filter by kind or mood, edit, delete single pages, export (`.txt` or JSON) and delete everything.

### Optional encrypted backup with Supabase

Only the encrypted vault is uploaded, and only after a passphrase is set, so the database never holds readable entries.

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor. It creates
   `journal_vaults` with row level security so each person can only read or change their own row.
2. Under **Authentication → Providers**, keep **Email** enabled (magic link).
3. Under **Authentication → URL Configuration**, set **Site URL** to your domain and add `https://YOUR-DOMAIN/kundalik` to the
   redirect URLs.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` and redeploy.

The flow uses PKCE, so the magic link must be opened in the same browser that requested it.

## Content and verification

- **Reflections** (`src/content/reflections.ts`) are SUKUN’s own words, labelled as such on the site.
- **Qur’an excerpts** (`src/content/spiritual.ts`) are copied from the Uthmani text of the King Fahd Complex (as published by
  quranenc.com, via the `quran-json` dataset) and were matched letter by letter against the cited surah and verse.
- **Hadith and duas** were matched against the Arabic of the cited collections (`hadith-json` dataset). Collection numbering
  follows the common printed editions; some websites number differently.
- **Uzbek meanings** are meaning translations (*ma’no tarjimasi*), not the Qur’an itself, and the page says so.
- **Before launch, have a qualified person** (an imam or a scholar of Qur’an and hadith) review every Arabic text,
  transliteration and meaning against a printed mushaf and the hadith collections. Automated matching is not a substitute for
  that review.

### Emergency numbers

The site uses only numbers that could be verified:

- **112** — unified emergency number in Uzbekistan
  ([kun.uz](https://kun.uz/en/news/2025/03/25/uzbekistans-unified-112-emergency-system-now-fully-operational-nationwide))
- **103** — ambulance ([GOV.UK travel advice](https://www.gov.uk/foreign-travel-advice/uzbekistan/getting-help))

No national psychological helpline could be verified, so none is listed. To add one after confirming it with the provider,
update the support card in `src/components/companion/Companion.tsx`, the “Qiyin paytda” section in `src/app/haqida/page.tsx`,
the footer, and the safety section of `src/lib/chat/systemPrompt.ts`.

### Sound

Every sound is synthesised live with the Web Audio API (`src/lib/sound/engine.ts`), so there is nothing to license. To use a
recording you have the rights to, put it in `public/audio/` and set `file` for that sound in `src/content/sounds.ts`; the
synthesised version remains the fallback.

## Testing

```bash
npm run lint        # ESLint
npm run typecheck   # TypeScript
npm test            # Vitest: encryption, journal model, chat validation, crisis detection, rate limit, content checks
npm run test:e2e    # Playwright: builds the site and tests it on desktop and a 390 px phone viewport
npm run test:live   # Playwright: the same browser checks against the deployed site (LIVE_URL, default tinchlik.vercel.app)
```

The end-to-end suite needs no keys or accounts. It starts two local stand-ins:

- `tests/mock-anthropic.mjs` streams Messages API responses. A message containing `RAD ET` gets a refusal, and `XATO` gets an
  upstream error.
- `tests/mock-supabase.mjs` implements magic-link sign-in with PKCE and the `journal_vaults` table with owner-only access.

On a machine without Playwright browsers, run `npx playwright install chromium` once.

## Deploying to Vercel

1. Import the repository in Vercel (framework: Next.js; the default build command works).
2. Add the environment variables above for Production (and Preview if you want Ko‘ngildosh there).
3. Deploy, then run `LIVE_URL=https://YOUR-DOMAIN npm run test:live` and check `/kongildosh` (it should not show the setup
   screen once `ANTHROPIC_API_KEY` is set) and `/sitemap.xml`. `GET /api/chat` answers `{"configured":true}` when the key is
   in place.
4. If you use Supabase, add the production `/kundalik` URL to its redirect URLs.

`test:live` leaves out Ko‘ngildosh and the cloud backup, which the local suite covers with its stand-ins.

If Ko‘ngildosh says its settings have a problem, open the deployment’s logs in Vercel and look for
`[kongildosh] upstream error`. The line gives Anthropic’s reason (never the conversation): `authentication_error` means
the key is wrong or revoked; “credit balance is too low” means the Anthropic account needs credits under **Plans &
Billing** in the Claude Console. Neither needs a redeploy once fixed, unless the key itself changed.

The site has no database requirement and every page except `/api/chat` is prerendered.

## Project structure

```
src/app/                 routes, metadata, sitemap, robots, manifest, icons, share image, /api/chat
src/components/          UI by area: calm, chrome, companion, home, journal, reflections, scene, sound, spiritual, ui
src/content/             all Uzbek copy and texts (navigation, reflections, spiritual texts, sounds, environments)
src/lib/chat/            prompt, validation, crisis detection, rate limit
src/lib/journal/         journal model, encryption, storage hook, optional cloud backup
src/lib/sound/           Web Audio engine and provider
supabase/schema.sql      optional backup table with row level security
tests/unit, tests/e2e    Vitest and Playwright suites, plus the two API stand-ins
assets/fonts             Newsreader (SIL Open Font License) for the share image
```

## License notes

Newsreader is used under the SIL Open Font License (`assets/fonts/OFL.txt`). Inter and Amiri Quran are loaded through
`next/font` (also OFL).
