# Photo credits

All background photos are from Unsplash, used under the **Unsplash License**: free to use for
commercial and non-commercial purposes, no permission or attribution required. It does not allow
selling the photos unaltered or using them to build a competing image service.
Licence text: https://unsplash.com/license

Files live in `src/assets/scenes/` as AVIF and WebP, 2560 px and 1280 px wide, cropped to 16:9.
They were fetched from images.unsplash.com on 2026-11-28.

| File prefix | Used for | Photo | Photographer | Source |
|---|---|---|---|---|
| `dawn-lake` | Home: top and "Our standard"; About, Services and other pages | Misty lake reflecting sunrise over mountains and forest | Scott Goodwill | https://unsplash.com/photos/MprDXksPXlE |
| `forest-light` | Home: Services and Wi-Fi; Wi-Fi & Networking page | Misty forest with golden light at sunrise (Krødsherad, Norway) | Barnabas Davoti | https://unsplash.com/photos/ex4oQc5AbLw |
| `georgian-bay` | Home: Cameras and Computers; Computer Help and Tech Checkup pages | Rocky islands in calm pink water (Georgian Bay, Ontario) | Lesly Derksen | https://unsplash.com/photos/EO93zL69YxU |
| `toronto-dusk` | Home: How it works; Security Cameras page | Toronto skyline with CN Tower, from the Toronto Islands | Jochem Raat | https://unsplash.com/photos/s0grRYEDaL4 |
| `night-lake` | Home: Contact; Contact, FAQ and blog pages | A lake surrounded by trees under a night sky | Evgeni Tcherkasski | https://unsplash.com/photos/gnNsFBnXzO8 |

To change a scene, replace the four files with the same prefix (keep each under 350 KB), update this
table, and rebuild. The scene for each page is chosen in `src/assets/scenes.js` (and the matching
preload in `build.mjs`).
