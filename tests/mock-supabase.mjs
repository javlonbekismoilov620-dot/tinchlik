// A minimal stand-in for the parts of Supabase that the journal backup uses
// (Auth magic link with PKCE, and the journal_vaults table with owner-only access).
// It lets the backup flow be tested without a real Supabase project.
//
//   node tests/mock-supabase.mjs [port]      (default 4020)
//
// Run the site with NEXT_PUBLIC_SUPABASE_URL=http://localhost:4020 and any
// NEXT_PUBLIC_SUPABASE_ANON_KEY. GET /__state shows the last magic-link request
// and the stored rows; POST /__reset clears everything.

import http from "node:http";

const port = Number(process.argv[2] || process.env.MOCK_SUPABASE_PORT || 4020);

let state = { otp: null, rows: {} };
const USER = { id: "11111111-2222-4333-8444-555555555555", email: "sinov@example.com" };
const TOKEN = "mock-access-token";

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "GET,POST,PATCH,DELETE,OPTIONS",
  "access-control-expose-headers": "content-range",
};

function send(res, status, body) {
  res.writeHead(status, { ...cors, "content-type": "application/json" });
  res.end(body === undefined ? "" : JSON.stringify(body));
}

function session() {
  const now = Math.floor(Date.now() / 1000);
  return {
    access_token: TOKEN,
    token_type: "bearer",
    expires_in: 3600,
    expires_at: now + 3600,
    refresh_token: "mock-refresh-token",
    user: { ...USER, aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() },
  };
}

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") return send(res, 204);
  const url = new URL(req.url, `http://localhost:${port}`);
  let raw = "";
  req.on("data", (c) => (raw += c));
  req.on("end", () => {
    const body = raw ? JSON.parse(raw) : null;
    const authed = req.headers.authorization === `Bearer ${TOKEN}`;

    if (url.pathname === "/__state") return send(res, 200, state);
    if (url.pathname === "/__reset") {
      state = { otp: null, rows: {} };
      return send(res, 200, { ok: true });
    }

    // ── Auth ──
    if (url.pathname === "/auth/v1/otp" && req.method === "POST") {
      state.otp = { email: body?.email, redirectTo: url.searchParams.get("redirect_to"), pkce: Boolean(body?.code_challenge) };
      return send(res, 200, {});
    }
    if (url.pathname === "/auth/v1/token" && url.searchParams.get("grant_type") === "pkce") {
      if (!body?.auth_code || !body?.code_verifier) return send(res, 400, { error: "invalid_request" });
      return send(res, 200, session());
    }
    if (url.pathname === "/auth/v1/token" && url.searchParams.get("grant_type") === "refresh_token") return send(res, 200, session());
    if (url.pathname === "/auth/v1/user") return authed ? send(res, 200, session().user) : send(res, 401, { message: "unauthorized" });
    if (url.pathname === "/auth/v1/logout") return send(res, 204);

    // ── journal_vaults (row level security: a row belongs to the token's user) ──
    if (url.pathname === "/rest/v1/journal_vaults") {
      if (!authed) return send(res, 401, { message: "JWT required" });
      if (req.method === "GET") {
        const row = state.rows[USER.id];
        const filter = url.searchParams.get("user_id");
        return send(res, 200, row && filter === `eq.${USER.id}` ? [{ vault: row.vault, updated_at: row.updated_at }] : []);
      }
      if (req.method === "POST") {
        const rows = Array.isArray(body) ? body : [body];
        for (const r of rows) {
          if (r.user_id !== USER.id) return send(res, 403, { code: "42501", message: "new row violates row-level security policy" });
          state.rows[r.user_id] = { vault: r.vault, updated_at: r.updated_at ?? new Date().toISOString() };
        }
        return send(res, 201);
      }
      if (req.method === "DELETE") {
        if (url.searchParams.get("user_id") === `eq.${USER.id}`) delete state.rows[USER.id];
        return send(res, 204);
      }
    }
    send(res, 404, { message: "not found" });
  });
});

server.listen(port, () => console.log(`mock supabase on :${port}`));
