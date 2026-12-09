// Larkhaven Dental Studio: a fictional, clearly labelled sample website by Triidenx IT Solutions.
// build.mjs writes each page to dist/samples/clinic/. Every page is noindex and stays out of the sitemap.
const B = "/samples/clinic/";
const PHONE = "(555) 010-0148", EMAIL = "hello@example.com";

const I = { // small line icons
  tooth:'<path d="M7 3.5c2-1 3.4.2 5 .2s3-1.2 5-.2c2.6 1.3 2.4 5.6.9 9-.8 1.8-.9 6.5-2.8 6.5-1.6 0-1.6-4.5-3.1-4.5S10.4 19 8.8 19c-1.9 0-2-4.7-2.8-6.5C4.6 9.1 4.4 4.8 7 3.5z"/>',
  spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
  shield:'<path d="M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
  child:'<circle cx="12" cy="7" r="3"/><path d="M6 21v-3a6 6 0 0112 0v3"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
  align:'<path d="M4 9c2.5-2 5.5-3 8-3s5.5 1 8 3"/><path d="M4 15c2.5 2 5.5 3 8 3s5.5-1 8-3"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  card:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',
  heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',
  chat:'<path d="M4 5h16v11H9l-5 4V5z"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  pin:'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  file:'<path d="M14 3H6v18h12V7l-4-4z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>'
};
const ic = (n, s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const arr = `<span class="arr">${ic("arrow", 18)}</span>`;

// illustrations



const mapArt = `<svg viewBox="0 0 600 360" role="img" aria-label="Map placeholder showing the clinic location">
<rect width="600" height="360" fill="#e9f1ee"/><path d="M0 250C120 220 200 300 330 260S520 180 600 210v150H0z" fill="#d7e8e1"/>
<path d="M0 120h600M0 230h600M150 0v360M330 0v360M480 0v360" stroke="#fff" stroke-width="14"/><path d="M0 60l600 260" stroke="#fff" stroke-width="22"/>
<path d="M0 60l600 260" stroke="#f3e2bd" stroke-width="6"/><rect x="190" y="140" width="110" height="70" rx="6" fill="#d3e6de"/><rect x="380" y="40" width="80" height="60" rx="6" fill="#d3e6de"/>
<g transform="translate(300 150)"><circle r="40" fill="#1d6b66" opacity=".15"/><path d="M0 24s-20-18-20-33a20 20 0 0140 0C20 6 0 24 0 24z" fill="#1d6b66"/><circle cy="-10" r="7" fill="#fff"/></g>
<text x="300" y="330" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" fill="#4d6267">Map placeholder · on a real site this shows the clinic's location</text>
</svg>`;

const avatar = (a, b, letter) => `<div class="av" aria-hidden="true"><svg viewBox="0 0 200 200"><defs><linearGradient id="av${letter}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="200" height="200" fill="url(#av${letter})"/><circle cx="160" cy="40" r="60" fill="#fff" opacity=".12"/><circle cx="100" cy="86" r="34" fill="#fff" opacity=".9"/><path d="M38 200c4-48 30-72 62-72s58 24 62 72z" fill="#fff" opacity=".9"/><text x="100" y="98" text-anchor="middle" font-family="Georgia,serif" font-size="30" fill="${b}">${letter}</text></svg></div>`;

const services = [
  ["tooth","Checkups & cleanings","checkups","Thorough exams and gentle cleanings that catch small problems before they grow.","Most people visit every six months. We check your teeth, gums and bite, take X-rays only when they're needed, and polish away buildup.","Adults and children who want to keep their teeth healthy."],
  ["shield","Fillings & crowns","restorative","Tooth-coloured fillings and crowns, with every option explained before we start.","We repair decay and damage with materials that match your teeth. You get the options and costs in writing before any treatment.","Anyone with a cavity, a cracked tooth or an old filling to replace."],
  ["child","Children's dentistry","kids","Calm, friendly visits that help kids feel at home in the chair.","Short, playful first visits, simple words and plenty of encouragement. Parents are always welcome in the room.","Children from their first tooth through their teens."],
  ["sun","Teeth whitening","whitening","In-studio and take-home whitening for a brighter, natural-looking smile.","We check that whitening is right for you first, then choose an in-studio session or custom take-home trays.","Adults with healthy teeth who want a brighter smile."],
  ["bolt","Emergency visits","emergency","Same-day appointments for toothaches, chips and broken fillings whenever possible.","Call as early as you can. We keep time aside each day for urgent problems and will tell you what to do until you arrive.","Anyone in pain or with a broken tooth."],
  ["align","Clear aligners","aligners","Straighten your teeth gradually with clear, removable aligners.","After a scan and a planning visit, you wear a series of clear trays. Regular check-ins keep treatment on track.","Teens and adults with crowding or gaps."]
];

// responsive photo (Pexels licence; generic imagery only, nobody shown endorsing anything)
const IMG = { hero:[[1600,1067],[900,600]], smile:[[1000,666],[600,400]], kids:[[1000,666],[600,400]], mirror:[[1400,933],[800,533]], room:[[801,1200],[534,800]] };
const photo = (n, alt, sizes, eager) => { const v = IMG[n]; return `<img src="${B}img/${n}-${v[0][0]}.jpg" srcset="${v.map(([w]) => `${B}img/${n}-${w}.jpg ${w}w`).join(", ")}" sizes="${sizes}" width="${v[0][0]}" height="${v[0][1]}" alt="${alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`; };
const phero = (crumb, kick, h1, lead, img, extra = "") => `<section class="phero dk"><div class="wrap"><div class="ptxt"><p class="crumbs"><a href="${B}">Home</a> / ${crumb}</p><span class="kick">${kick}</span><h1>${h1}</h1><p class="lead">${lead}</p>${extra}</div>${img ? `<div class="pimg">${img}</div>` : ""}</div></section>`;
const marquee = () => { const w = ["Checkups & cleanings", "Fillings & crowns", "Children's dentistry", "Teeth whitening", "Emergency visits", "Clear aligners", "Evening appointments", "Direct insurance billing"]; const row = w.map(t => `<span>${t}</span><i>✦</i>`).join(""); return `<div class="marq" aria-hidden="true"><div>${row}${row}</div></div>`; };

const nav = [["", "Home"], ["services/", "Services"], ["about/", "About"], ["new-patients/", "New patients"], ["contact/", "Contact"]];

function page({ path, title, desc, body, head = "" }) {
  const cur = B + path;
  return `<!doctype html><html lang="en-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | Larkhaven Dental Studio (sample design)</title><meta name="description" content="${desc} A sample website design by Triidenx IT Solutions; not a real business.">
<meta name="robots" content="noindex,follow"><meta name="theme-color" content="#fffdf9"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/fonts/hanken.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${B}site.css">${head}</head><body>
<a class="skip" href="#main">Skip to content</a>
<p class="note"><strong>Sample design by Triidenx IT Solutions.</strong> Larkhaven Dental Studio is not a real business. <a href="/website-development/">See our web development services</a></p>
<header class="hd"><div class="wrap">
 <a class="brand" href="${B}"><svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#1d6b66"/><path d="M13.5 11c3-1.6 5 .3 6.5.3s3.5-1.9 6.5-.3c3.7 2 3.4 8 1.3 12.8-1.1 2.6-1.3 9.2-4 9.2-2.3 0-2.3-6.4-3.8-6.4s-1.5 6.4-3.8 6.4c-2.7 0-2.9-6.6-4-9.2-2.1-4.8-2.4-10.8 1.3-12.8z" fill="#fff"/><circle cx="31" cy="9" r="3" fill="#d9952f"/></svg><span><b>Larkhaven<span class="tag">SAMPLE</span></b><small>Dental Studio</small></span></a>
 <nav class="nav" id="nav" aria-label="Main"><ul>${nav.map(([p, t]) => `<li><a href="${B + p}"${B + p === cur ? ' aria-current="page"' : ""}>${t}</a></li>`).join("")}</ul></nav>
 <a class="call" href="${B}contact/">${PHONE}</a><a class="btn" href="${B}contact/">Book a visit</a>
 <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav"><span class="sr">Open menu</span><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg></button>
</div></header>
<main id="main">${body}</main>
<footer class="ft"><div class="wrap"><div class="cols">
 <div><a class="brand" href="${B}"><span><b>Larkhaven</b><small>Dental Studio</small></span></a><p style="margin-top:1rem;max-width:22rem">Gentle, modern dentistry for the whole family, explained in plain language.</p></div>
 <div><h2 class="fh">Visit</h2><ul><li>Your Town, Ontario</li><li>${PHONE}</li><li>${EMAIL}</li></ul></div>
 <div><h2 class="fh">Explore</h2><ul>${nav.map(([p, t]) => `<li><a href="${B + p}">${t}</a></li>`).join("")}</ul></div>
 <div><h2 class="fh">Hours</h2><ul><li>Mon–Thu: 8 am – 8 pm</li><li>Fri: 8 am – 4 pm</li><li>Sat: 9 am – 2 pm</li></ul></div>
</div><div class="legal"><span><strong>Sample design.</strong> Larkhaven Dental Studio is fictional. This website was designed and built by <a href="/">Triidenx IT Solutions</a> to show the kind of site we make.</span><span>Stock photos from Pexels (Anna Shvets, Andrea Piacquadio, iam luisao, kaboompics, Pavel Danilyuk). Photos are for illustration only.</span><a href="/contact/?need=web#quote">Want a website like this? Get a quote →</a></div></div></footer>
<script src="${B}site.js" defer></script></body></html>`;
}

const ctaBand = (h = "Ready for a calmer kind of dental visit?") => `<section><div class="wrap"><div class="band rv"><div><h2>${h}</h2><p>Book online in a minute, or call and we'll find a time that suits you.</p></div><div class="btns" style="margin:0"><a class="btn gold" href="${B}contact/">Book an appointment ${arr}</a></div></div></div></section>`;

const faqs = [
  ["Are you accepting new patients?", "Yes. New patients of all ages are welcome, and you can book your first visit online or by phone."],
  ["Do you bill my insurance directly?", "Yes. We bill most insurance plans directly, so you only pay any portion your plan doesn't cover."],
  ["What should I do in a dental emergency?", "Call us as early as you can. We keep time aside each day for urgent problems and will tell you what to do until you arrive."],
  ["I'm nervous about the dentist. Can you help?", "Absolutely. Tell us when you book. We'll go at your pace, explain each step before we do it, and you can ask for a break at any time."],
  ["How often should my family have a checkup?", "Most people do well with a checkup and cleaning every six months. We'll suggest a schedule that fits your own teeth and gums."]
];
const faqHtml = faqs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("");

export function clinicPages() {
  const P = {};

  P["index.html"] = page({ path: "", title: "Gentle family dentistry", desc: "Gentle, modern family dentistry with evening and Saturday appointments.", head: `<link rel="preload" as="image" href="${B}img/hero-1600.jpg" imagesrcset="${B}img/hero-1600.jpg 1600w, ${B}img/hero-900.jpg 900w" imagesizes="100vw" fetchpriority="high">`, body: `
<section class="hero ph"><div class="bg">${photo("hero", "A dentist chatting with a relaxed patient in a bright treatment room", "100vw", true)}</div><div class="wrap">
 <div class="hcopy"><span class="kick rv">Family dentistry · Your Town, Ontario</span>
  <h1 class="rv" data-d="80">Gentle dental care for <em>the whole family.</em></h1>
  <p class="lead rv" data-d="160">Checkups, cleanings and treatment explained in plain language, with evening and Saturday appointments that fit around school and work.</p>
  <div class="btns rv" data-d="240"><a class="btn gold" href="${B}contact/">Book an appointment ${arr}</a><a class="btn ghost" href="${B}services/">Explore services</a></div>
  <ul class="trust rv" data-d="320"><li>${ic("check", 20)}New patients welcome</li><li>${ic("check", 20)}Direct insurance billing</li><li>${ic("check", 20)}Same-day emergencies</li></ul></div>
 <div class="hchips"><div class="chip c1"><i>${ic("cal", 20)}</i><span><b>Evening hours</b>Mon–Thu until 8 pm</span></div><div class="chip c2"><i>${ic("heart", 20)}</i><span><b>Nervous patients</b>We go at your pace</span></div></div>
</div></section>
${marquee()}

<section class="sand"><div class="wrap">
 <div class="head"><span class="kick">Our services</span><h2>Everything your family needs, <em>under one roof.</em></h2><p class="lead">From a child's first visit to a brighter smile, every treatment starts with a clear explanation and a written plan.</p></div>
 <div class="grid g3">${services.map(([i, t, id, d], k) => `<a class="card rv" data-d="${k * 70}" href="${B}services/#${id}"><div class="ic${k % 3 === 1 ? " g" : ""}">${ic(i, 26)}</div><h3>${t}</h3><p>${d}</p><span class="more">Learn more ${arr}</span></a>`).join("")}</div>
</div></section>

<section><div class="wrap split">
 <div class="pic deco rv">${photo("smile", "A smiling patient relaxing in a dental chair", "(min-width:960px) 560px, 90vw")}<div class="badge"><i>${ic("heart", 20)}</i><span><b>Comfort first</b>Breaks whenever you need them</span></div></div>
 <div class="rv" data-d="120"><span class="kick">Why Larkhaven</span><h2>A dental visit that feels <em>calm, not clinical.</em></h2><p class="lead">We designed the studio around how patients feel: bright rooms, unhurried appointments, and a team that explains before it treats.</p>
  <ul class="ticks"><li><strong>Plain-language plans.</strong> Every option and cost in writing before treatment.</li><li><strong>Time that fits your week.</strong> Early mornings, evenings and Saturdays.</li><li><strong>Gentle by default.</strong> Comfort breaks whenever you need them.</li><li><strong>Family visits.</strong> Book back-to-back appointments for the whole family.</li></ul>
  <a class="more" href="${B}about/">Meet the team ${arr}</a></div>
</div></section>

<section class="dark"><div class="wrap">
 <div class="stats">${[["Evenings", "Open until 8 pm, Monday to Thursday"], ["Saturdays", "Morning appointments every week"], ["Direct billing", "To most insurance plans"], ["Same day", "Emergency visits whenever possible"]].map(([b, s], k) => `<div class="rv" data-d="${k * 80}"><b>${b}</b><span>${s}</span></div>`).join("")}</div>
</div></section>

<section><div class="wrap split rev">
 <div class="pic deco g rv">${photo("kids", "A young child giving a thumbs-up in the dental chair beside a dentist", "(min-width:960px) 560px, 90vw")}</div>
 <div class="rv" data-d="120"><span class="kick">Children's dentistry</span><h2>Visits kids actually <em>look forward to.</em></h2><p class="lead">Short, playful appointments, simple words and plenty of encouragement. Parents are always welcome in the room.</p><ul class="ticks"><li>First visit from the first tooth</li><li>A calm, step-by-step introduction to the chair</li><li>Back-to-back family bookings</li></ul><a class="more" href="${B}services/#kids">About children's visits ${arr}</a></div>
</div></section>

<section class="pband"><div class="bg">${photo("mirror", "", "100vw")}</div><div class="wrap"><div class="pb rv"><span class="kick">Teeth whitening</span><h2>A brighter smile, <em>done gently.</em></h2><p>In-studio or take-home whitening, after we check it's right for your teeth.</p><div class="btns"><a class="btn gold" href="${B}services/#whitening">Explore whitening ${arr}</a></div></div></div></section>

<section class="sand"><div class="wrap">
 <div class="head c"><span class="kick">Your first visit</span><h2>Simple from <em>the very first call.</em></h2></div>
 <ol class="steps">${[["Book online or call", "Pick a time that suits you. We confirm by email or text and send a short form to fill in at home."], ["Exam and cleaning", "We check your teeth and gums, take X-rays only if needed, and talk you through what we see."], ["A clear plan", "If you need treatment, you get the options and costs in writing, with no pressure to decide on the spot."]].map(([h, p], k) => `<li class="rv" data-d="${k * 90}"><h3>${h}</h3><p>${p}</p></li>`).join("")}</ol>
</div></section>

<section><div class="wrap">
 <div class="head c"><span class="kick">Patient reviews</span><h2>What patients <em>say.</em></h2></div>
 <div class="reviews rv"><b>Your Google reviews appear here</b>On a real website, this section shows the clinic's genuine Google reviews. Sample sites never show made-up reviews.</div>
</div></section>

<section class="sand"><div class="wrap"><div class="head c"><span class="kick">Questions</span><h2>Good to <em>know.</em></h2></div><div class="faq">${faqHtml}</div></div></section>
${ctaBand()}` });

  P["services/index.html"] = page({ path: "services/", title: "Dental services", desc: "Checkups, fillings and crowns, children's dentistry, whitening, emergency visits and clear aligners.", body: `
${phero("Services", "Our services", "Care for every smile, <em>at every age.</em>", "Every treatment starts with an explanation in plain language and a written plan, so you always know what's next and what it costs.", photo("room", "A modern treatment room with a dental chair and equipment", "(min-width:960px) 420px, 90vw", true))}
<section><div class="wrap grid" style="gap:1.6rem">${services.map(([i, t, id, d, long, who], k) => `
 <article class="card rv" id="${id}" style="padding:clamp(1.6rem,4vw,2.8rem)"><div class="split" style="gap:2rem;align-items:start"><div><div class="ic${k % 2 ? " g" : ""}">${ic(i, 26)}</div><h2 style="font-size:clamp(1.7rem,3vw,2.3rem);margin-top:0">${t}</h2><p class="lead" style="font-size:1.1rem">${d}</p></div>
 <div><h3 style="font-size:1.05rem;font-family:var(--sans);font-weight:700;margin-top:.4rem">What to expect</h3><p class="mut">${long}</p><h3 style="font-size:1.05rem;font-family:var(--sans);font-weight:700">Who it's for</h3><p class="mut">${who}</p><a class="more" href="${B}contact/">Book this service ${arr}</a></div></div></article>`).join("")}
</div></section>
${ctaBand("Not sure which service you need?")}` });

  P["about/index.html"] = page({ path: "about/", title: "About the studio", desc: "Meet the team and learn how Larkhaven Dental Studio cares for patients.", body: `
${phero("About", "About us", "Modern dentistry, <em>with a human touch.</em>", "Larkhaven was designed around one idea: a dental visit should feel calm, clear and unhurried, for every member of the family.", photo("smile", "A smiling patient relaxing in a dental chair", "(min-width:960px) 520px, 90vw", true))}
<section><div class="wrap split"><div class="pic deco g rv">${photo("kids", "A young child giving a thumbs-up in the dental chair beside a dentist", "(min-width:960px) 560px, 90vw")}</div><div class="rv" data-d="120"><span class="kick">Our approach</span><h2>We explain first. <em>Then we treat.</em></h2><p class="lead">You'll always see what we see, hear your options in plain language, and get a written plan before any treatment begins.</p><ul class="ticks"><li>Unhurried appointments with time for questions</li><li>Comfort breaks whenever you need them</li><li>Kids' visits designed to be fun, not scary</li></ul></div></div></section>
<section class="sand"><div class="wrap"><div class="head c"><span class="kick">Our values</span><h2>What you can <em>count on.</em></h2></div>
 <div class="grid g4">${[["chat", "Clear answers", "No jargon. We explain what we see and what each option means."], ["card", "Honest costs", "Treatment costs in writing before we start, never a surprise."], ["heart", "Gentle care", "We go at your pace and check in with you throughout."], ["clock", "Your time matters", "Appointments that run on time, with evening and Saturday hours."]].map(([i, t, d], k) => `<div class="card rv" data-d="${k * 70}"><div class="ic">${ic(i, 26)}</div><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></div></section>
<section><div class="wrap"><div class="head"><span class="kick">The team</span><h2>The people <em>you'll meet.</em></h2><p class="lead">Team names and portraits are placeholders in this sample. A real site shows the clinic's own team.</p></div>
 <div class="grid g4 team">${[["#1d6b66", "#134c49", "A", "Dr. Team Member", "Lead dentist"], ["#d9952f", "#a86c14", "B", "Dr. Team Member", "Family dentist"], ["#5aa784", "#2f7a5b", "C", "Team Member", "Dental hygienist"], ["#6f8fa3", "#3f5f72", "D", "Team Member", "Patient coordinator"]].map(([a, b, l, n, r], k) => `<div class="rv" data-d="${k * 70}">${avatar(a, b, l)}<p class="role">${r}</p><h3>${n}</h3></div>`).join("")}</div></div></section>
${ctaBand("Come and see the studio for yourself.")}` });

  P["new-patients/index.html"] = page({ path: "new-patients/", title: "New patients", desc: "What to bring, insurance and payment, and what happens at your first visit.", body: `
${phero("New patients", "New patients", "Welcome. <em>Here's what to expect.</em>", "Your first visit takes about an hour. Here's everything you need to know before you arrive.", photo("hero", "A dentist explaining a treatment plan to a patient", "(min-width:960px) 520px, 90vw", true), `<div class="btns"><a class="btn gold" href="${B}contact/">Book your first visit ${arr}</a></div>`)}
<section><h2 class="sr">Before your visit</h2><div class="wrap grid g3">
 <div class="card rv"><div class="ic">${ic("file", 26)}</div><h3>What to bring</h3><ul class="ticks" style="margin-top:.6rem"><li>Photo ID and your insurance card</li><li>A list of any medications you take</li><li>Previous X-rays, if you have them</li></ul></div>
 <div class="card rv" data-d="80"><div class="ic g">${ic("card", 26)}</div><h3>Insurance & payment</h3><p>We bill most insurance plans directly. Any remaining amount can be paid by debit or credit card, and we'll always confirm the cost before treatment.</p></div>
 <div class="card rv" data-d="160"><div class="ic">${ic("heart", 26)}</div><h3>Feeling nervous?</h3><p>Let us know when you book. We'll take extra time, explain each step and stop whenever you need a break.</p></div>
</div></section>
<section class="sand"><div class="wrap split"><div class="rv"><span class="kick">Forms</span><h2>Save time with your <em>forms at home.</em></h2><p class="lead">Fill in your health history before your visit, so you can spend your appointment on what matters.</p><div class="btns"><a class="btn" href="#" data-sample-btn="form-note">${ic("file", 20)} Download patient form</a></div><p class="sent" id="form-note" tabindex="-1" role="status" style="margin-top:1rem">This is a sample site, so there's no form to download. A real site links the clinic's own forms here.</p></div>
 <ol class="steps rv" data-d="120" style="grid-template-columns:1fr">${[["Arrive a few minutes early", "We'll welcome you and check your details."], ["Exam, X-rays if needed, and cleaning", "We'll talk you through everything as we go."], ["Your plan, in writing", "Options and costs, with time for your questions."]].map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join("")}</ol></div></section>
<section><div class="wrap"><div class="head c"><span class="kick">Questions</span><h2>New patient <em>questions.</em></h2></div><div class="faq">${faqHtml}</div></div></section>
${ctaBand("Ready to book your first visit?")}` });

  P["contact/index.html"] = page({ path: "contact/", title: "Book an appointment", desc: "Book an appointment, find the studio and see opening hours.", body: `
${phero("Contact", "Contact", "Book an <em>appointment.</em>", "Send a request and our team will get back to you to confirm a time. For emergencies, please call.", "")}
<section><div class="wrap split" style="align-items:start">
 <form class="form rv" data-sample novalidate><h2 style="font-size:1.8rem;margin:0">Request a visit</h2>
  <div class="row2"><div><label for="c-first">First name</label><input id="c-first" autocomplete="off"></div><div><label for="c-last">Last name</label><input id="c-last" autocomplete="off"></div></div>
  <div class="row2"><div><label for="c-phone">Phone</label><input id="c-phone" type="tel" autocomplete="off"></div><div><label for="c-email">Email</label><input id="c-email" type="email" autocomplete="off"></div></div>
  <div class="row2"><div><label for="c-type">Reason for visit</label><select id="c-type"><option>Checkup and cleaning</option><option>New patient exam</option><option>Emergency</option><option>Whitening</option><option>Clear aligners</option><option>Something else</option></select></div><div><label for="c-time">Preferred time</label><select id="c-time"><option>Morning</option><option>Afternoon</option><option>Evening</option><option>Saturday</option></select></div></div>
  <div><label for="c-msg">Anything we should know?</label><textarea id="c-msg" rows="4"></textarea></div>
  <button class="btn" type="submit">Send request ${arr}</button>
  <p class="sent" tabindex="-1" role="status">This is a sample form, so nothing was sent. On a real website, requests go straight to the clinic's inbox.</p></form>
 <div class="rv" data-d="120"><div class="map">${mapArt}</div>
  <dl class="info"><dt>Phone</dt><dd>${PHONE}</dd><dt>Email</dt><dd>${EMAIL}</dd><dt>Location</dt><dd>Your Town, Ontario</dd></dl>
  <table class="hours" aria-label="Opening hours"><tbody><tr><td>Monday – Thursday</td><td>8 am – 8 pm</td></tr><tr><td>Friday</td><td>8 am – 4 pm</td></tr><tr><td>Saturday</td><td>9 am – 2 pm</td></tr><tr><td>Sunday</td><td>Closed</td></tr></tbody></table></div>
</div></section>` });

  return P;
}
