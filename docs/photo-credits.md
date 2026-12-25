# Photo credits

All background photos are from Unsplash, used under the **Unsplash License**: free to use for
commercial and non-commercial purposes, no permission or attribution required. It does not allow
selling the photos unaltered or using them to build a competing image service.
Licence text: https://unsplash.com/license

Files live in `src/assets/scenes/` as AVIF and WebP, 2560 px and 1280 px wide, cropped to 16:9.
They were fetched from images.unsplash.com on 2026-11-28. None show people or readable brand logos.

| File prefix | Used for | Photo | Photographer | Source |
|---|---|---|---|---|
| `toronto-dusk` | Home: top and "Our standard"; Services, About and other pages | Toronto skyline with CN Tower, from the Toronto Islands | Jochem Raat | https://unsplash.com/photos/s0grRYEDaL4 |
| `camera-wall` | Home: Cameras; Security Cameras page | A security camera mounted on a wall | Alberto Lung | https://unsplash.com/photos/pDtgBIGa0cM |
| `desk-night` | Home: Computers; Computer & Device Support page and its blog posts | A laptop computer sitting on top of a desk | Baltasar Henderson | https://unsplash.com/photos/Z9EqrbfPIAc |
| `patch-panel` | Home: Services, Network and How it works; Network Solutions and Structured Cabling pages | A bunch of blue wires connected to each other | Scott Rodgerson | https://unsplash.com/photos/PSpf_XgOM5w |
| `web-code` | Website Development page | A monitor displaying HTML code (added 2026-12-03) | Pankaj Patel | https://unsplash.com/photos/u2Ru4QBXA5Q |
| `biz-office` | Business IT Services page (ceiling darkened, invented screen text softened; screen glow, setup spinner, cabinet lights, Wi-Fi light and city lights animated; added 2026-12-13) | An IT professional, seen from behind, setting up laptops for staff in a small office at night, beside a wall network cabinet. | AI-generated image supplied by the owner (no photographer) | Owner-generated; check the image tool's commercial-use terms |
| `audit-room` | IT Audits & Health Checks page (slightly darkened; status lights and screen glow animated; added 2026-12-12) | An IT auditor, seen from behind, checking fully cabled server racks with a tablet and laptop cart. | AI-generated image supplied by the owner (no photographer) | Owner-generated; check the image tool's commercial-use terms |
| `night-lake` | Home: Contact; Contact, FAQ and blog pages | A lake surrounded by trees under a night sky | Evgeni Tcherkasski | https://unsplash.com/photos/gnNsFBnXzO8 |
| `ai-wave` | AI Consulting page | Not a photo: abstract teal and gold light threads, drawn in-house with a script on 2026-12-25 (no third-party licence) | Triidenx | — |

Removed on 2026-11-28 (no longer used): dawn-lake (Scott Goodwill), forest-light (Barnabas Davoti),
georgian-bay (Lesly Derksen), living-room (Franco Debartolo).

To change a scene, replace the four files with the same prefix (keep each under 350 KB), update this
table, and rebuild. The scene for each page is chosen in `src/assets/scenes.js` (and the matching
preload in `build.mjs`).

## Demo photos

All from Unsplash under the Unsplash License, downloaded 2026-12-05. Cropped to 16:9; readable licence plates and car badges blurred. Files are in `src/assets/demo/`.

| File | Used on | Description | Photographer | Source |
|---|---|---|---|---|
| `nv-garage-*`, `nv-gzoom-*` | Home: Cameras (night vision and zoom slider) | Cars parked in a dimly lit underground garage | Haberdoedas | https://unsplash.com/photos/0R5LL3cHYZM |
