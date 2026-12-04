// Builds the Q&A assistant data: hand-written entries (qa-source.mjs) + entries generated from content.mjs.
// Used by build.mjs. Returns { data, markdown } and throws if any answer breaks the owner's rules.
import { QA, MERGE, EXTRA } from "./qa-source.mjs";
import "../src/assets/qa-engine.js"; // defines globalThis.TXQA

export const THRESHOLDS = { high: 0.55, low: 0.3, margin: 0.03 }; // chosen on the tuning + fresh sets (scripts/qa-test.mjs) to keep confident wrong answers low

const slug = s => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const lc = s => s.replace(/^([A-Z])(?![A-Z0-9])/, m => m.toLowerCase());
const DISPLAY = [[/\bwifi\b/gi, "Wi-Fi"], [/\bcctv\b/gi, "CCTV"], [/\bnvr\b/gi, "NVR"], [/\bdvr\b/gi, "DVR"], [/\bnas\b/gi, "NAS"],
  [/\bups\b/gi, "UPS"], [/\bvpn\b/gi, "VPN"], [/\bmacos\b/gi, "macOS"], [/\bmac\b/g, "Mac"], [/\bwindows\b/g, "Windows"], [/\bit\b(?= (support|services|help|health|audit))/g, "IT"]];
function display(p) {
  let s = p.trim();
  for (const [re, to] of DISPLAY) s = s.replace(re, to);
  s = s.replace(/\bi\b/g, "I").replace(/\bim\b/g, "I'm");
  s = s.charAt(0).toUpperCase() + s.slice(1);
  if (/^(how|what|whats|do|does|can|is|are|why|where|when|who|will|should|which)\b/i.test(s) && !/[?.!]$/.test(s)) s += "?";
  return s;
}

const SVC_TOPIC = { "wifi-networking": "wifi", "structured-cabling": "cabling", "security-cameras": "cameras", "computer-help": "computers", "business-it": "business" };
const SVC_WORDS = { "wifi-networking": ["wifi", "network", "wifi installation"], "structured-cabling": ["cabling", "ethernet cabling", "network cabling"],
  "security-cameras": ["camera installation", "cameras", "security cameras"], "computer-help": ["computer help", "computer repair", "laptop"],
  "business-it": ["business it", "office it", "business"], "website-development": ["website", "web design", "website development"] };
const CAT_TOPIC = { wifi: "wifi", cameras: "cameras", computers: "computers", business: "business", plans: "checkup" };
const CABLING_ITEMS = /cabl|cat6|ethernet|ceiling|patch|rack|closet|server|nas|ups|as-built/i;

export function buildQA({ services, catalog, roadmap, blog, generalFaq, C }) {
  const tokens = s => s.replace(/\{PHONE\}/g, C.phone).replace(/\{EMAIL\}/g, C.email).replace(/\{QUOTE\}/g, "/contact/#quote")
    .replace(/\{AREA\}/g, `${C.onsiteArea}, with remote support across ${C.remoteArea}`);
  const clean = s => String(s).replace(/<[^>]+>/g, "").replace(/\*\*/g, "").replace(/&amp;/g, "&").replace(/\$\{C\.responseTime\}/g, C.responseTime).trim();
  const hand = QA.map(e => ({ ...e, a: tokens(e.a), gen: false }));
  const gen = [];
  const add = (id, topic, link, a, p, chips = []) => gen.push({ id, topic, link, a: tokens(clean(a)), p, chips, gen: true });

  for (const s of services.filter(s => !s.hidden)) {
    const t = SVC_TOPIC[s.slug] || "general", link = "/" + s.slug + "/", w = SVC_WORDS[s.slug] || [s.nav.toLowerCase()];
    const list = arr => arr.map(x => "- " + clean(x)).join("\n");
    add(`included-${s.slug}`, t, link, `${s.nav} includes:\n${list(s.included)}`,
      [`what is included in ${s.nav}`, `what does ${s.nav} include`, ...w.map(x => `what is included with ${x}`), ...w.map(x => `what do you do for ${x}`), `${s.nav} included`], [`notincluded-${s.slug}`, `prepare-${s.slug}`]);
    if (s.notIncluded) add(`notincluded-${s.slug}`, t, link, `Not included in ${s.nav}:\n${list(s.notIncluded)}`,
      [`what is not included in ${s.nav}`, ...w.map(x => `what is not included with ${x}`), ...w.map(x => `what dont you do for ${x}`), ...w.map(x => `${x} exclusions`)], [`included-${s.slug}`]);
    if (s.prepare) add(`prepare-${s.slug}`, t, link, `To prepare for ${s.nav}:\n${list(s.prepare)}`,
      [`how do i prepare for ${s.nav}`, ...w.map(x => `how to prepare for ${x}`), ...w.map(x => `what do i need ready for ${x}`), ...w.map(x => `before you come for ${x}`)], [`steps-${s.slug}`]);
    add(`steps-${s.slug}`, t, link, `How ${s.nav} works:\n${s.steps.map((x, i) => `- ${i + 1}. ${clean(x)}`).join("\n")}`,
      [`how does ${s.nav} work`, ...w.map(x => `process for ${x}`), ...w.map(x => `steps for ${x}`), ...w.map(x => `how does ${x} work`)], ["quote-how"]);
    s.faqs.forEach(([q, a], i) => add(`faq-${s.slug}-${i + 1}`, t, link, a, [q, ...w.map(x => `${x}: ${q}`), `${q} (${s.nav})`, `question about ${s.nav}: ${q}`]));
  }
  for (const c of catalog) {
    const topic0 = CAT_TOPIC[c.id] || "general";
    for (const item of c.now || []) {
      const cab = c.id === "wifi" && CABLING_ITEMS.test(item), topic = cab ? "cabling" : topic0;
      const link = cab ? "/structured-cabling/" : "/" + c.page + "/", name = lc(item);
      add(`offer-${slug(item)}`, topic, link, `Yes, ${name} is one of our services, under ${cab ? "Structured Cabling & Racks" : c.title}. Every job starts with a free written quote: {QUOTE}`,
        [item, `do you do ${name}`, `do you offer ${name}`, `can you help with ${name}`, `i need ${name}`, `${name} service`], ["quote-how"]);
    }
    for (const item of c.soon || []) {
      const name = lc(item);
      add(`notyet-${slug(item)}`, topic0, "/" + c.page + "/", `Not yet. ${item} is planned for later but isn't offered at the moment. Ask us about what we do offer in ${c.title}.`,
        [item, `do you do ${name}`, `do you offer ${name}`, `can you install ${name}`, `i need ${name}`, `${name} service`], ["services"]);
    }
  }
  for (const item of roadmap || []) {
    const name = lc(item);
    add(`notyet-${slug(item)}`, "general", "/services/", `Not yet. ${item} is planned for later but isn't offered at the moment.`,
      [item, `do you do ${name}`, `do you offer ${name}`, `can you help with ${name}`, `i need ${name}`, `can you make ${name}`], ["services"]);
  }
  for (const b of blog) { const k = b.slug.replace(/-/g, " "); add(`guide-${b.slug}`, "general", `/blog/${b.slug}/`, `Our guide covers this: ${clean(b.title)}. Read it at /blog/${b.slug}/`,
    [clean(b.title), clean(b.desc), k, `${k} guide`, `article about ${k}`, `tips on ${k}`], []); }
  for (const [q, a] of generalFaq) if (!/\[/.test(a)) add(`gfaq-${slug(q)}`, "general", "/faq/", a, [q, `faq: ${q}`, `${q} (general question)`, `quick question: ${q}`, `i want to know: ${q}`], []);

  // Generated entries listed in MERGE are folded into the hand-written entry that answers them better.
  const byId = Object.fromEntries(hand.map(e => [e.id, e]));
  const alias = {}, kept = [];
  for (const e of gen) {
    const to = MERGE[e.id];
    if (!to) { kept.push(e); continue; }
    if (!byId[to]) throw new Error(`Q&A: MERGE target "${to}" for ${e.id} does not exist`);
    alias[e.id] = to;
    const have = new Set(byId[to].p.map(x => x.toLowerCase()));
    // Bring over only the core question or service name; the templated variants would add noise to the hand-written entry.
    for (const q of e.p.slice(0, e.id.startsWith('offer-') || e.id.startsWith('notyet-') ? 2 : 1)) if (!have.has(q.toLowerCase())) { byId[to].p.push(q); have.add(q.toLowerCase()); }
  }
  for (const id of Object.keys(MERGE)) if (!gen.some(e => e.id === id)) throw new Error(`Q&A: MERGE lists "${id}", which is not generated`);
  const all = [...hand, ...kept];
  for (const [id, more] of Object.entries(EXTRA)) {
    const e = all.find(x => x.id === (alias[id] || id));
    if (!e) throw new Error(`Q&A: EXTRA lists "${id}", which does not exist`);
    const have = new Set(e.p.map(x => x.toLowerCase()));
    for (const q of more) if (!have.has(q.toLowerCase())) { e.p.push(q); have.add(q.toLowerCase()); }
  }
  const ids = new Set(all.map(e => e.id));
  if (ids.size !== all.length) throw new Error("Q&A: duplicate entry ids");
  const problems = [];
  for (const e of all) {
    e.chips = e.chips.map(c => alias[c] || c).filter(c => c !== e.id);
    for (const c of e.chips) if (!ids.has(c)) problems.push(`${e.id}: follow-up "${c}" does not exist`);
    if (e.p.length < 5) problems.push(`${e.id}: only ${e.p.length} example questions`);
    problems.push(...lint(e));
  }
  if (problems.length) throw new Error("Q&A assistant data failed checks:\n  " + problems.join("\n  "));

  const entries = all.map(e => ({ id: e.id, t: e.topic, q: display(e.p[0]), a: e.a, l: e.link || "", c: e.chips, p: e.p }));
  const data = { ...THRESHOLDS, phone: C.phone, entries };
  return { data, markdown: markdown(all, alias, C), stats: { hand: hand.length, generated: kept.length, merged: Object.keys(alias).length,
    paraphrases: all.reduce((n, e) => n + e.p.length, 0) } };
}

// Rules every answer must pass. Negated sentences ("We don't provide 24/7 ...") are allowed.
const RULES = [
  [/\$\s?\d|\b\d+\s?(dollars|bucks|cad)\b/i, "a price"],
  [/\b\d+\s?(-|to)?\s?\d*\s?(minutes?|hours?|hrs|days?|weeks?|months?|years?)\b(?! in the field)/i, "a duration or time promise"],
  [/\b(same[- ]day|next[- ]day|within \d|today|tomorrow)\b/i, "a timing promise"],
  [/\b\d+[- ]?(day|month|year)s?\s+(warranty|guarantee)\b|\blifetime (warranty|guarantee)\b/i, "a warranty period"],
  [/\b(we are|we're|fully|are) (certified|licensed|insured|bonded|accredited)\b/i, "a certification claim"],
  [/\b247\b|\b24\/7\b|\bround[- ]the[- ]clock\b/i, "24/7 cover"],
  [/\bfibre optic installation\b|\bfiber optic installation\b/i, "fibre installation"],
  [/\[[A-Z][A-Z \-:]+\]/, "a placeholder"],
  [/\b(new company|new business|just started|one-man|one man|sole proprietor)\b/i, "start-up wording"],
  [/https?:\/\//i, "an external link"],
];
function lint(e) {
  const out = [];
  for (const sentence of e.a.split(/(?<=[.!?])\s+|\n/)) {
    const negated = /^(notincluded|notyet)-/.test(e.id) || /\b(don't|do not|doesn't|isn't|aren't|not|never|no)\b/i.test(sentence);
    for (const [re, what] of RULES) if (re.test(sentence) && !(negated && !/placeholder|external/.test(what))) {
      if (what === "a duration or time promise" && /\b(5\+ years|2 to 8|10-gigabit|120V)\b/i.test(sentence)) continue;
      if (what === "a timing promise" && /"Today" for urgency/.test(sentence)) continue;
      out.push(`${e.id}: answer contains ${what}: "${sentence.trim()}"`);
    }
  }
  return out;
}

function markdown(all, alias, C) {
  const T = { general: "General, company and quotes", wifi: "Wi-Fi and networks", cabling: "Structured cabling and racks", cameras: "Security cameras",
    computers: "Computers and devices", business: "Business IT", checkup: "IT Health Checks" };
  const esc = s => String(s).replace(/\|/g, "\\|").replace(/\n/g, "<br>");
  let md = `# Website assistant: every question and answer\n\nGenerated by \`node build.mjs\` from \`assistant/qa-source.mjs\` (hand-written) and \`content.mjs\` (generated). ` +
    `Do not edit this file; change the source and rebuild.\n\n${all.length} answers, ${all.reduce((n, e) => n + e.p.length, 0)} example questions. ` +
    `"Generated" rows come from the service pages and update automatically.\n\nTo change wording: edit the answer in \`assistant/qa-source.mjs\` (hand-written) or the matching text in \`content.mjs\` (generated), then rebuild.\n`;
  for (const k of Object.keys(T)) {
    const rows = all.filter(e => e.topic === k);
    if (!rows.length) continue;
    md += `\n## ${T[k]} (${rows.length})\n\n| ID | Example questions | Answer | Link | Source |\n|---|---|---|---|---|\n`;
    for (const e of rows) md += `| ${e.id} | ${esc(e.p.slice(0, 4).join(" · "))}${e.p.length > 4 ? ` (+${e.p.length - 4})` : ""} | ${esc(e.a)} | ${e.link || ""} | ${e.gen ? "generated" : "hand-written"} |\n`;
  }
  const merged = Object.entries(alias);
  if (merged.length) md += `\n## Generated questions answered by a hand-written entry (${merged.length})\n\n` + merged.map(([g, h]) => `- ${g} → ${h}`).join("\n") + "\n";
  return md;
}
