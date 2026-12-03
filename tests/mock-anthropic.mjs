// A tiny stand-in for the Anthropic Messages API used by the end-to-end tests.
// It streams Server-Sent Events in the same shape as the real API, so the
// Ko‘ngildosh route can be exercised without a real key or network access.
//
//   node tests/mock-anthropic.mjs [port]
//
// Behaviour depends on the last user message:
//   contains "RAD ET"  → the reply ends with stop_reason "refusal"
//   contains "XATO"    → the API answers 500
//   contains "KREDIT"  → the API answers 400 "credit balance is too low", as it does for an account without credits
//   otherwise          → a short reply streamed in small pieces
// The most recent request (headers + body) is served at GET /__last for assertions.

import http from "node:http";

const port = Number(process.argv[2] || process.env.MOCK_ANTHROPIC_PORT || 4010);
let last = null;

const REPLY = "Seni eshitdim. Bugun charchagandek tuyulyapsan — bu juda tabiiy. Hozir o‘zingni qanday his qilyapsan?";

function sse(res, event, data) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/__last") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(last));
    return;
  }
  if (req.method !== "POST" || !req.url.startsWith("/v1/messages")) {
    res.writeHead(404).end();
    return;
  }
  let raw = "";
  req.on("data", (c) => (raw += c));
  req.on("end", async () => {
    const body = JSON.parse(raw || "{}");
    last = { url: req.url, headers: req.headers, body };
    const lastUser = [...(body.messages || [])].reverse().find((m) => m.role === "user");
    const text = typeof lastUser?.content === "string" ? lastUser.content : "";

    if (text.includes("KREDIT")) {
      res.writeHead(400, { "content-type": "application/json", "request-id": "req_mock_credit" });
      res.end(JSON.stringify({ type: "error", error: { type: "invalid_request_error", message: "Your credit balance is too low to access the Anthropic API. Please go to Plans & Billing to upgrade or purchase credits." } }));
      return;
    }

    if (text.includes("XATO")) {
      res.writeHead(500, { "content-type": "application/json" });
      res.end(JSON.stringify({ type: "error", error: { type: "api_error", message: "mock failure" } }));
      return;
    }

    res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" });
    sse(res, "message_start", {
      type: "message_start",
      message: {
        id: "msg_mock",
        type: "message",
        role: "assistant",
        model: body.model,
        content: [],
        stop_reason: null,
        stop_sequence: null,
        usage: { input_tokens: 12, output_tokens: 1 },
      },
    });
    sse(res, "content_block_start", { type: "content_block_start", index: 0, content_block: { type: "text", text: "" } });
    const refusal = text.includes("RAD ET");
    const pieces = refusal ? ["Kechir"] : REPLY.match(/.{1,12}/gsu);
    for (const p of pieces) {
      sse(res, "content_block_delta", { type: "content_block_delta", index: 0, delta: { type: "text_delta", text: p } });
      await new Promise((r) => setTimeout(r, 25));
    }
    sse(res, "content_block_stop", { type: "content_block_stop", index: 0 });
    sse(res, "message_delta", {
      type: "message_delta",
      delta: { stop_reason: refusal ? "refusal" : "end_turn", stop_sequence: null },
      usage: { output_tokens: 20 },
    });
    sse(res, "message_stop", { type: "message_stop" });
    res.end();
  });
});

server.listen(port, () => console.log(`mock anthropic on :${port}`));
