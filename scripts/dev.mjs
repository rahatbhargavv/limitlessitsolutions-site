// Local preview: serves dist/ on http://localhost:3000, rebuilds when sources change,
// and reloads open pages after each rebuild. No dependencies. Run: npm run dev
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const DIST = path.join(ROOT, "dist");
const PORT = Number(process.env.PORT) || 3000;
const WATCH = ["src", "content.mjs", "build.mjs", "site.config.mjs"];
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml" };
const RELOAD = `<script>(()=>{const s=new EventSource("/__reload");s.onmessage=()=>location.reload()})()</script>`;

const clients = new Set();
let building = false, again = false, timer;

function build(reason) {
  if (building) { again = true; return; }
  building = true;
  const t0 = Date.now();
  const p = spawn(process.execPath, ["build.mjs"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] });
  let out = "";
  p.stdout.on("data", d => out += d); p.stderr.on("data", d => out += d);
  p.on("close", code => {
    building = false;
    const first = out.split("\n").find(l => l.trim()) || "";
    if (code === 0) {
      console.log(`[dev] rebuilt in ${Date.now() - t0} ms (${reason}): ${first}`);
      for (const res of clients) res.write("data: reload\n\n");
    } else {
      console.error(`[dev] BUILD FAILED (${reason}):\n${out}`);
    }
    if (again) { again = false; build("queued change"); }
  });
}

// macOS can report a watch event when a file is only read (every build reads these files),
// so rebuild only when a file's modified time really changed.
const mtimes = new Map();
const mtime = f => { try { return fs.statSync(f).mtimeMs; } catch { return -1; } };
function changed(f) { const m = mtime(f), prev = mtimes.get(f); mtimes.set(f, m); return prev === undefined ? true : m !== prev; }
function seed(f) {
  const st = fs.statSync(f);
  if (st.isDirectory()) for (const e of fs.readdirSync(f)) seed(path.join(f, e)); else mtimes.set(f, st.mtimeMs);
}

for (const w of WATCH) {
  const full = path.join(ROOT, w);
  if (!fs.existsSync(full)) continue;
  seed(full);
  const isDir = fs.statSync(full).isDirectory();
  fs.watch(full, { recursive: isDir }, (_e, file) => {
    const target = isDir && file ? path.join(full, file) : full;
    if (!changed(target)) return;
    clearTimeout(timer);
    timer = setTimeout(() => build(path.relative(ROOT, target)), 150);
  });
}

function send(res, file, status = 200) {
  const ext = path.extname(file).toLowerCase();
  let body = fs.readFileSync(file);
  if (ext === ".html") body = body.toString().replace(/<\/body>/i, RELOAD + "</body>");
  res.writeHead(status, { "Content-Type": TYPES[ext] || "application/octet-stream", "Cache-Control": "no-store" });
  res.end(body);
}

// POST /api/chat runs the same handler as the Cloudflare Pages Function. The key comes from
// ANTHROPIC_API_KEY in your shell, or from an `ant auth login` profile.
async function chat(req, res) {
  try {
    const { handleChat } = await import("../assistant/handler.mjs");
    const kbFile = path.join(ROOT, "assistant", "knowledge.generated.mjs");
    const { SYSTEM_PROMPT } = await import(kbFile + "?v=" + mtime(kbFile)); // fresh after each rebuild
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const request = new Request(`http://localhost:${PORT}${req.url}`, {
      method: req.method, headers: req.headers, body: req.method === "POST" ? Buffer.concat(chunks) : undefined,
    });
    const response = await handleChat(request, process.env, { systemPrompt: SYSTEM_PROMPT });
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) for await (const c of response.body) res.write(c);
    res.end();
  } catch (e) {
    console.error("[dev] /api/chat failed:", e);
    if (!res.headersSent) res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Local assistant error, see the dev server log." }));
  }
}

http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (url === "/api/chat") return void chat(req, res);
  if (url === "/__reload") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store", Connection: "keep-alive" });
    res.write(": connected\n\n");
    clients.add(res); req.on("close", () => clients.delete(res));
    return;
  }
  let file = path.join(DIST, url);
  if (!file.startsWith(DIST)) { res.writeHead(403).end(); return; }
  try {
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!fs.existsSync(file) && fs.existsSync(file + ".html")) file += ".html";
    if (fs.existsSync(file)) return send(res, file);
    const nf = path.join(DIST, "404.html");
    if (fs.existsSync(nf)) return send(res, nf, 404);
    res.writeHead(404).end("Not found");
  } catch {
    // dist/ is briefly empty while build.mjs rewrites it; ask the browser to retry
    res.writeHead(503, { "Retry-After": "1" }).end("Rebuilding, refresh in a second");
  }
}).listen(PORT, () => {
  console.log(`[dev] http://localhost:${PORT}  (watching ${WATCH.join(", ")})`);
  build("start");
});
