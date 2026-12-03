// Cloudflare Pages Function: POST /api/chat -> website assistant (see assistant/handler.mjs).
// Needs the encrypted environment variable ANTHROPIC_API_KEY in the Pages project settings.
import { handleChat } from "../../assistant/handler.mjs";

export const onRequestPost = ({ request, env }) => handleChat(request, env);
export const onRequest = () =>
  new Response(JSON.stringify({ error: "Use POST." }), { status: 405, headers: { "Content-Type": "application/json", Allow: "POST" } });
