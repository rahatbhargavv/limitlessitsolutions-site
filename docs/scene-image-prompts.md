# Scene image prompts (AI-generated scenes)

Run each prompt in your image tool (for example Gemini or ChatGPT). For each scene, make the
**main** image first, then the **foreground** image. If the tool lets you edit an image, ask it
for the foreground layer from the main image so the two line up.

Save them as PNG or JPG into one folder with these names, then tell Claude the folder:

| Scene | Main file | Foreground file |
|---|---|---|
| Wi-Fi (home at night) | `wifi-home.png` | `wifi-home-fg.png` |
| Cameras (porch at blue hour) | `camera-porch.png` | `camera-porch-fg.png` |
| Computers (desk at golden hour) | `desk.png` | `desk-fg.png` |
| How it works (network rack) | `rack.png` | `rack-fg.png` |

Rules for every image: no people, no readable logos, brand names or text, no real software on
screens, nothing that identifies a real address. If the result has any of these, regenerate it.

Stock scenes stay as they are: **top of the page** uses the Toronto skyline at dusk
(`toronto-dusk`) and **Contact** uses the night sky over a lake (`night-lake`).

---

## 1. Wi-Fi: warm living room at night

**Main**
```
Photo-realistic interior photograph of a warm, tidy, modern living room in a Toronto home at
night. A small white Wi-Fi router with two softly glowing green status lights sits on a low wooden
shelf on the right third of the frame. Warm table lamp light, a comfortable sofa, a few plants,
a large window showing a soft blue night sky and distant city lights. Calm, uncluttered, inviting.
The left third of the image is quiet and darker (plain wall and soft shadow) so white text can sit
on it. Shot on a 35 mm lens at eye level, natural low light, shallow depth of field, professional
architectural interior photography, high dynamic range, realistic textures.
16:9 landscape, at least 2560 x 1440 pixels.
No people, no pets, no readable text, no logos or brand names, no screens showing content.
```

**Foreground**
```
The same living room scene and camera angle as before, but show ONLY the nearest foreground
objects: the arm of the sofa in the bottom-left corner and the edge of the lamp and shelf in the
bottom-right corner, in the same lighting. Everything else (walls, window, router, room) replaced
by a perfectly flat solid pure green background, colour #00FF00, with clean hard edges and no green
spill or shadows on the objects. 16:9, same size as the main image. No people, no text, no logos.
```

## 2. Security cameras: home porch at blue hour

**Main**
```
Photo-realistic exterior photograph of the front porch of a modern Canadian family home at blue
hour, just after sunset. A small, neat white security camera is mounted under the porch eave on
the right third of the frame, with a tiny soft blue status light. Warm light glows from the front
windows and a porch light; a clean front door, a few potted plants, light snow-free landscaping,
a deep blue evening sky. Calm, safe, well-kept. Keep the left third of the image darker and simple
(sky, trees in shadow) so white text can sit on it. Shot on a 35 mm lens from the front path at
eye level, professional real-estate and architectural photography, realistic materials,
high dynamic range.
16:9 landscape, at least 2560 x 1440 pixels.
No people, no house numbers, no street signs, no readable text, no logos or brand names.
```

**Foreground**
```
The same porch scene and camera angle as before, but show ONLY the nearest foreground objects:
the porch railing and the potted plants at the bottom of the frame, in the same blue-hour
lighting. Everything else replaced by a perfectly flat solid pure green background, colour
#00FF00, with clean hard edges and no green spill. 16:9, same size as the main image.
No people, no text, no logos.
```

## 3. Computers: home-office desk at golden hour

**Main**
```
Photo-realistic interior photograph of a clean, modern home-office desk beside a large window at
golden hour. An open silver laptop on the right third of the desk, its screen showing only a soft
abstract gradient glow (no interface, no text). A small plant, a ceramic mug, a notebook, cables
neatly managed. Warm low sun streaming through the window, soft long shadows, calm and productive.
The left third of the image is a softly lit plain wall so white text can sit on it. Shot on a
35 mm lens at desk height, shallow depth of field, professional interior photography, realistic
textures, high dynamic range.
16:9 landscape, at least 2560 x 1440 pixels.
No people, no readable text, no logos or brand names (no apple or other logo on the laptop).
```

**Foreground**
```
The same desk scene and camera angle as before, but show ONLY the nearest foreground objects:
the front edge of the desk with the mug and the plant, in the same golden-hour lighting.
Everything else replaced by a perfectly flat solid pure green background, colour #00FF00, with
clean hard edges and no green spill. 16:9, same size as the main image. No people, no text, no logos.
```

## 4. How it works: tidy small-business network rack

**Main**
```
Photo-realistic photograph of a small, very tidy network cabinet in a small business back office:
a short open rack with a patch panel, a network switch with rows of tiny green and amber status
lights, and neatly bundled, colour-coded cables with plain blank labels. Soft cool ambient light
with a gentle warm accent, calm and professional, slight depth of field. Place the rack on the
right half of the frame; the left third is a dim, plain wall so white text can sit on it.
Shot on a 50 mm lens, professional commercial photography, realistic metal and cable textures.
16:9 landscape, at least 2560 x 1440 pixels.
No people, no readable text or labels, no logos or brand names on any equipment.
```

**Foreground**
```
The same rack scene and camera angle as before, but show ONLY the nearest foreground objects:
the bundle of cables entering from the bottom-right corner and the edge of the cabinet door, in
the same lighting. Everything else replaced by a perfectly flat solid pure green background,
colour #00FF00, with clean hard edges and no green spill. 16:9, same size as the main image.
No people, no text, no logos.
```
