// Website assistant: answers visitor questions from the site's own content using Claude.
// Shared by the Cloudflare Pages Function (functions/api/chat.js) and the local preview
// (scripts/dev.mjs). Takes a Web Request, returns a Web Response streaming server-sent events:
//   data: {"t":"text chunk"}   ... then   data: {"done":true}   or   data: {"error":"message"}
import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT } from "./knowledge.generated.mjs";

const MODEL = "claude-opus-5-5";
const MAX_TURNS = 12;          // messages kept from the conversation (user + assistant)
const MAX_USER_CHARS = 600;    // longest question a visitor can send
const MAX_ASSISTANT_CHARS = 2500;

const FALLBACK_TEXT =
  "Sorry, I can't help with that here. For anything about your own job, please request a free quote or call us.";

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

// Keep only well-formed text turns, starting with a user turn and ending with the newest user turn.
function cleanMessages(raw) {
  if (!Array.isArray(raw)) return null;
  const out = [];
  for (const m of raw.slice(-MAX_TURNS)) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") return null;
    const text = m.content.trim().slice(0, m.role === "user" ? MAX_USER_CHARS : MAX_ASSISTANT_CHARS);
    if (!text) continue;
    if (out.length && out[out.length - 1].role === m.role) out[out.length - 1].content += "\n\n" + text;
    else out.push({ role: m.role, content: text });
  }
  while (out.length && out[0].role !== "user") out.shift();
  if (!out.length || out[out.length - 1].role !== "user") return null;
  return out;
}

export async function handleChat(request, env = {}, { systemPrompt = SYSTEM_PROMPT } = {}) {
  if (request.method !== "POST") return json(405, { error: "Use POST." });

  // Only accept calls from this site's own pages.
  const origin = request.headers.get("Origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) return json(403, { error: "Not allowed." });

  const apiKey = env.ANTHROPIC_API_KEY;
  let body;
  try { body = await request.json(); } catch { return json(400, { error: "Invalid request." }); }
  const messages = cleanMessages(body && body.messages);
  if (!messages) return json(400, { error: "Invalid conversation." });

  // In production the key must come from the Pages secret. Locally the SDK can also use
  // an `ant auth login` profile, so only refuse when we are clearly on Cloudflare.
  if (!apiKey && env.CF_PAGES) return json(503, { error: "The assistant is not set up yet." });
  let client;
  try { client = new Anthropic(apiKey ? { apiKey } : {}); }
  catch { return json(503, { error: "The assistant is not set up yet. Please call us or request a free quote." }); }

  const enc = new TextEncoder();
  const send = (ctrl, obj) => ctrl.enqueue(enc.encode("data: " + JSON.stringify(obj) + "\n\n"));

  const stream = new ReadableStream({
    async start(ctrl) {
      let wrote = false;
      try {
        const s = client.beta.messages.stream({
          model: MODEL,
          max_tokens: 2000, // short chat answers; also caps cost per reply on a public page
          output_config: { effort: "low" },
          // If a safety classifier declines, the API retries on a fallback model in the same call.
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          system: [{ type: "text", text: systemPrompt, cache_control: { type: "ephemeral" } }],
          messages,
        });
        for await (const ev of s) {
          if (ev.type === "content_block_delta" && ev.delta.type === "text_delta" && ev.delta.text) {
            wrote = true;
            send(ctrl, { t: ev.delta.text });
          }
        }
        const final = await s.finalMessage();
        if (final.stop_reason === "refusal" || !wrote) send(ctrl, { t: (wrote ? "\n\n" : "") + FALLBACK_TEXT });
        send(ctrl, { done: true });
      } catch (err) {
        let msg = "The assistant is unavailable right now. Please call us or request a free quote.";
        if (err instanceof Anthropic.RateLimitError) msg = "The assistant is busy right now. Please try again in a minute, or call us.";
        else if (err instanceof Anthropic.AuthenticationError) msg = "The assistant is not set up yet. Please call us or request a free quote.";
        console.error("[assistant]", err && err.status, err && err.message);
        send(ctrl, { error: msg });
      } finally {
        ctrl.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}
