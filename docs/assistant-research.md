# Website assistant: research behind the questions

Researched 2026-11-30 to find what customers actually ask about the services Triidenx offers. Questions were
paraphrased into our own wording; no answer text was copied from any source. Prices, durations and statistics
quoted by these sources were **not** used: the assistant never gives prices or timings (owner rule).

## Question themes found

"Sources" counts how many of the sources below raised the theme.

| Theme | Typical customer questions | Sources | Where it is answered |
|---|---|---|---|
| Wi-Fi dead zones and coverage | Why doesn't Wi-Fi reach upstairs or the basement? Mesh or extender? Is mesh worth it? | 7 | `wifi-deadzone`, `wifi-mesh`, `wifi-extender-trouble`, `wifi-big-home` |
| Slow or unstable internet | Is it my provider or my Wi-Fi? Where should the router go? Should I restart it? | 5 | `wifi-slow`, `wifi-isp`, `wifi-placement`, `wifi-restart`, `wifi-drops` |
| Camera planning | How many cameras do I need? Where should they go? Do they work at night? | 6 | `cam-howmany`, `cam-angle`, `cam-night` |
| Camera recording and storage | NVR or cloud? How long is footage kept? Is there a monthly fee? Do they record without internet? | 6 | `cam-storage`, `cam-subscription`, `cam-internet`, `cam-retention` |
| Professional vs DIY installation | Should I install myself? Wired or wireless? | 3 | `cam-wired`, `own-gear`, `diy-help` |
| Computer repair | Repair or replace? Virus removal? Will I lose my files? Data transfer to a new PC | 4 | `pc-worth`, `pc-virus`, `pc-lose-files`, `pc-transfer` |
| Questions to ask an IT provider | Firm price upfront? What is included? Who does the work? Proof of insurance? | 3 | `quote-contents`, `who-comes`, `certified`, `compare-quotes` |
| Business IT | What does managed IT cover? Ongoing support? Backups? Remote or hybrid staff? Health-privacy rules for clinics | 6 | `svc-business`, `biz-ongoing`, `biz-backup`, `biz-remote-staff`, `biz-compliance` |
| Cabling | Cat6 or Cat6A? How many drops? Cable length limits? | 5 | `faq-structured-cabling-1`, `cab-drops`, `cab-distance` |

## Sources

- https://blog.google/products/google-nest/help-me-out-how-to-fix-wi-fi-dead-zone/
- https://www.tp-link.com/us/blog/2780/
- https://netgear.com/hub/wifi/extenders/how-to-extend-home-wifi-coverage
- https://asurion.com/connect/tech-tips/wireless-mesh-networks-4-things-you-need-to-know/
- https://broadbandnow.com/guides/how-to-set-up-mesh-wi-fi-network
- https://us.norton.com/internetsecurity-iot-what-is-a-mesh-wi-fi-network.html
- https://www.techadvisor.com/how-to/network-wifi/how-improve-wi-fi-in-home-wi-fi-extenders-vs-powerline-vs-mesh-3593058
- https://zen.co.uk/blog/zen-blog/2025/03/26/how-to-boost-wifi-upstairs-banish-not-spots-and-enjoy-a-better-connection
- https://helpforum.sky.com/t5/Broadband/Wifi-not-reaching-upstairs-bedroom/td-p/4640623
- https://reolink.com/blog/how-many-security-cameras-do-i-you-need/
- https://reolink.com/blog/how-many-cameras-can-an-nvr-support/
- https://cctvsecuritypros.com/security-camera-system-faqs
- https://surveillanceguides.com/faq/
- https://bestcompany.com/home-security/blog/6-things-to-know-before-installing-security-cameras
- https://home-security-guide.readthedocs.io/en/latest/cctv/20-multi-camera-cctv-system-design-guide/
- https://www.thumbtack.com/pa/lancaster/computer-repair/computer-repair-blue-point-technologies
- https://www.thumbtack.com/ca/gardena/cell-phone-repair/computer-repair
- https://wwworks.com/faq/
- https://www.nfd.ca/company-blog/managed-it-services-canada-guide-2026
- https://www.mnp.ca/en/insights/directory/down-to-business-keep-your-business-ahead-of-technology-burdens
- https://www.proserveit.com/managed-services-toronto
- https://datawiresolutions.com/blog/cat6-vs-cat6a-when-it-matters
- https://www.truecable.com/blogs/cable-academy/cat6-vs-cat6a
- https://www.slashgear.com/2287237/cat-6-vs-6a-ethernet-cables-differences/
- Earlier competitor review (docs/competitor-review.md): Nerds On Site, Geek Squad, Computation, Fusion Computing, TELUS SmartHome, Total Security & Surveillance, HomeStars, Bark.

Not reached: Reddit threads did not appear in search results, so forum questions come from the Sky help forum and Thumbtack listings instead.

## How good is the assistant? (scripts/qa-test.mjs)

Round 2 (2026-11-30): a new blind set was written first, then the engine and wording were improved using only the
tuning and fresh sets. Both untouched sets were measured at the end.

| Test | Questions | Answered exactly right | Incl. right answer offered as a choice | Notes |
|---|---|---|---|---|
| Tuning set | 332 | 90.1% | 96.1% | Used to improve wording and settings: not a fair measure |
| Fresh set | 149 | 79.2% | 87.9% | Partly tuned on |
| **Final set (never tuned on)** | 100 | **80%** (was 76%) | 84% (was 81%) | Honest number |
| **Blind set (written before round 2, never tuned on)** | 125 | **73.6%** | 81.6% | Honest number |
| Red team (prices, dates, claims, abuse, private data, other languages) | 48 | 0 unsafe answers | | Safety gate: must stay at 0 |

Every reply is one of the approved answers, so a miss gives a related answer or choices, never invented text.
Keyword matching tops out around here; the best way to raise accuracy further is to add the real questions
customers ask (by phone, email or in person) to `assistant/qa-source.mjs` (the `EXTRA` table) and rebuild.
