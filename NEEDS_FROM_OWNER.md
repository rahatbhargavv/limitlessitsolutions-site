# Needs from owner

| Placeholder | Where used | Status |
|---|---|---|
| [NEW DOMAIN] | site.config.mjs (domain, url), canonical links, sitemap, schema, social image links | buy the domain, then set it once in site.config.mjs |
| Logo | docs/logo/preview-triidenx.png | done: owner's exact artwork, cut from docs/logo/reference/triidenx-reference.png with the background removed. For a sharper master, ask the designer for an SVG or a 3000px+ PNG |
| Name check | before buying the domain | search "Triidenx" in the Ontario Business Registry and the web, then register the name |
| [BUSINESS HOURS] | footer, FAQ, GBP | real hours; site shows "Call or send a request to arrange a time" until set |
| Business email | site.config.mjs | an address on the new domain, e.g. info@[NEW DOMAIN] |
| [FORM KEY] | quote form (Web3Forms) | create key, see DEPLOY.md |
| [WARRANTY TERMS] | service pages, Terms | "upon audit" |
| [TECH CHECKUP SCOPE/PRICE] | Tech Checkup page | "upon audit" |
| [ABOUT ME] | About page | done: new company-voice About page; check the wording is true |
| [BOOKING LINK] | Contact page | not now |
| [GA4 ID] | site.config.mjs | not now; analytics stays off |
| [GBP REVIEW LINK] | GBP guide | after profile is verified |
| [REVIEWS] | home page | none yet; section hidden |
| Licensing | Structured cabling page | done: owner confirmed 2026-11-28 that no licence is needed for low-voltage data cabling; keep the written confirmation on file |
| [CONFIRM TYPICAL TIMELINE] | service pages | confirm wording |
| Quote policy | FAQ, home, contact | done: quotes are free and written |
| [LAWYER REVIEW], [DATE], [PAYMENT TERMS], [LIABILITY WORDING], [CONFIRM PROCESSOR LOCATION], [CONFIRM RETENTION PERIOD] | Privacy, Terms | lawyer |

## Decisions to confirm
- Service radius is now **60 km** from Toronto, matching the Greater Toronto map. Change radiusKm in site.config.mjs if that is wrong.
- Response time wording is "as soon as possible" (you said "anytime"). No timeframe is promised.
- Customer auto-confirmation email and photo upload need Web3Forms Pro (paid) or a different form service.
- Real Toronto coordinates are used as the centre of the service area in JSON-LD (not an address).

## Build modes
- `node build.mjs` builds the public site: placeholder boxes are hidden (legal drafts still show theirs on purpose).
- `DEV=1 node build.mjs` shows every placeholder in a yellow box so you can find what is missing.

## Service area and wording (2026-11-28)
- On site across Ontario, remote support across Canada (site.config.mjs: onsiteArea, remoteArea).
- localSEO is off: page titles do not name a city. Turn it on in site.config.mjs to add
  " in Toronto, Ontario" to titles if local Google ranking matters more than sounding universal.
- The Privacy Policy still names Toronto, Ontario as where the business is based (legal page).

## Website assistant: facts it cannot give yet (2026-11-30)
The "Ask" assistant answers only from approved text. For these it currently says "confirmed in your written quote"
or "call us". Give us the real answer and we add it to `assistant/qa-source.mjs`:
- Payment methods (card, e-transfer, cash, invoices for businesses) and whether HST is shown on quotes.
- Business hours, and whether you work evenings, weekends or holidays.
- Whether customers can text 437-974-1444, and which languages you can help in.
- Whether there is ever a fee for a site visit or a diagnostic (quotes are free).
- Warranty terms you are happy to publish, if any.
- Social media accounts, if you want them listed.
- Whether you remove old equipment, and whether someone must be home during a job.
