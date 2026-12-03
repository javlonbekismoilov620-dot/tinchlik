import Anthropic from "@anthropic-ai/sdk";
import { connection } from "next/server";
import { rateLimit } from "@/lib/chat/rateLimit";
import { SYSTEM_PROMPT } from "@/lib/chat/systemPrompt";
import { validateChatBody } from "@/lib/chat/validate";

/**
 * Ko‘ngildosh API.
 *  GET  → { configured } so the page can show a setup screen instead of a broken chat.
 *  POST → streams the reply as newline-delimited JSON events:
 *         {"type":"text","text":"…"} … then {"type":"done"} | {"type":"refusal"} | {"type":"error","code":"…"}
 *
 * The API key stays on the server. Message contents are never logged.
 */

const DEFAULT_MODEL = "claude-opus-5-5";
const EFFORTS = ["low", "medium", "high", "xhigh", "max"] as const;
type Effort = (typeof EFFORTS)[number];

function config() {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  const model = process.env.ANTHROPIC_MODEL?.trim() || DEFAULT_MODEL;
  const envEffort = process.env.ANTHROPIC_EFFORT?.trim() as Effort | undefined;
  const effort: Effort = envEffort && EFFORTS.includes(envEffort) ? envEffort : "low";
  return { apiKey, model, effort };
}

function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(data, { status, headers: { "cache-control": "no-store", ...headers } });
}

function clientKey(req: Request) {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0] : req.headers.get("x-real-ip"))?.trim() || "unknown";
}

export async function GET() {
  // read the environment at request time, never at build time
  await connection();
  return json({ configured: Boolean(config().apiKey) });
}

export async function POST(req: Request) {
  const { apiKey, model, effort } = config();
  if (!apiKey) return json({ error: "not_configured" }, 503);

  const limited = rateLimit(clientKey(req));
  if (!limited.ok) return json({ error: "rate_limited", retryAfter: limited.retryAfter }, 429, { "retry-after": String(limited.retryAfter) });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid" }, 400);
  }
  const valid = validateChatBody(body);
  if (!valid.ok) return json({ error: valid.error }, valid.status);

  const client = new Anthropic({ apiKey, maxRetries: 2, timeout: 120_000 });
  const abort = new AbortController();
  req.signal.addEventListener("abort", () => abort.abort(), { once: true });
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: Record<string, unknown>) => {
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          // the client has gone away
        }
      };
      try {
        const upstream = client.beta.messages.stream(
          {
            model,
            max_tokens: 4096,
            system: SYSTEM_PROMPT,
            messages: valid.messages,
            output_config: { effort },
            // cache the stable prefix (system prompt and earlier turns) between turns
            cache_control: { type: "ephemeral" },
            // a declined request is retried server-side on Anthropic's recommended fallback model
            ...(model.includes("haiku") ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }),
          },
          { signal: abort.signal },
        );

        for await (const event of upstream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            send({ type: "text", text: event.delta.text });
          }
        }
        const final = await upstream.finalMessage();
        if (final.stop_reason === "refusal") send({ type: "refusal" });
        else send({ type: "done", stop: final.stop_reason });
      } catch (err) {
        if (abort.signal.aborted) return;
        if (err instanceof Anthropic.APIError) {
          // Anthropic's error type and message describe the request or the account, never the conversation
          const detail = (err.error as { error?: { type?: string; message?: string } } | undefined)?.error;
          const reason = `${detail?.type ?? err.name}: ${detail?.message ?? ""}`.slice(0, 300);
          console.error(`[kongildosh] upstream error ${err.status ?? "?"} ${reason} (request ${err.requestID ?? "?"})`);
          // an empty credit balance comes back as a 400; like a bad key, only the site owner can fix it
          const billing = err.status === 400 && /credit balance/i.test(detail?.message ?? "");
          const code =
            err.status === 429 || err.status === 529 || err.status === 503
              ? "busy"
              : err.status === 401 || err.status === 403 || billing
                ? "auth"
                : "upstream";
          send({ type: "error", code });
        } else {
          console.error("[kongildosh] stream failed", err instanceof Error ? err.name : "unknown");
          send({ type: "error", code: "network" });
        }
      } finally {
        try {
          controller.close();
        } catch {
          // already closed
        }
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "x-accel-buffering": "no",
    },
  });
}
