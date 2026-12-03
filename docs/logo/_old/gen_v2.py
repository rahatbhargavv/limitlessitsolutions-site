"""Logo v2: refined stippled eagle.
Changes from v1 (gen_stipple.py): a real eagle silhouette (hooked beak in profile, six
separated primary feathers per wing, scalloped trailing edge, fanned tail); dot size follows
the wing bones so the leading edge is bold and the feathers dissolve; a few loose dots drift
off each wing tip. Wordmark outlines are reused from the v1 files (no font tooling needed).
Run from docs/logo:  python3 gen_v2.py
"""
import math, re, os

INK = "#14524F"; BG = "#0B1F1E"; W = "#FFFFFF"
HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, "..", "..", "src", "assets")

# ---- silhouette (200 x 200 box, body axis x = 100) ----
DY = 10  # vertical centring of the whole bird in the 200 box
RIGHT = [  # from right side of neck, round the right wing, down to the tail centre
    (106, 51), (116, 56), (131, 49), (147, 38), (161, 27), (171, 16),
    (177, 2), (170, 27),          # primary 1 (tip, then the gap after it)
    (191, 12), (175, 39),         # primary 2
    (198, 31), (176, 51),         # primary 3
    (194, 52), (172, 61),         # primary 4
    (183, 70), (163, 72),         # primary 5
    (160, 86), (149, 80), (145, 95), (134, 89), (130, 104), (120, 98), (117, 111),  # secondaries
    (112, 115), (111, 127), (108, 138),                                              # flank
    (128, 160), (117, 157), (115, 172), (106, 166), (100, 178),                     # tail fan
]
HEAD_R = [(100, 23), (106, 25), (110, 31), (111, 39), (108, 46)]                      # back of head
HEAD_L = [(93, 51), (91, 46), (87, 43), (82, 45), (76, 43), (79, 36), (85, 32), (91, 27), (96, 24)]  # throat, hooked beak, brow
LEFT = [(200 - x, y) for x, y in reversed(RIGHT[1:-1])]                              # mirror of wing/flank/tail
POLY = [(x, y + DY) for x, y in HEAD_R + RIGHT + LEFT + [(84, 56)] + HEAD_L]
TIPS = []
BONES = [((x1, y1 + DY), (x2, y2 + DY)) for (x1, y1), (x2, y2) in
         [((100, 38), (100, 135)), ((104, 62), (140, 42)), ((140, 42), (172, 16)),
          ((96, 62), (60, 42)), ((60, 42), (28, 16))]]


def inside(px, py):
    c = False; n = len(POLY)
    for i in range(n):
        x1, y1 = POLY[i]; x2, y2 = POLY[(i + 1) % n]
        if (y1 > py) != (y2 > py) and px < (x2 - x1) * (py - y1) / (y2 - y1) + x1:
            c = not c
    return c


def seg_dist(px, py, a, b):
    (x1, y1), (x2, y2) = a, b
    dx, dy = x2 - x1, y2 - y1
    t = max(0, min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy + 1e-9)))
    return math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))


def edge_dist(px, py):
    return min(seg_dist(px, py, POLY[i], POLY[(i + 1) % len(POLY)]) for i in range(len(POLY)))


def bone_dist(px, py):
    return min(seg_dist(px, py, a, b) for a, b in BONES)


def smooth(t):
    t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)


def dots(S=5.0, rmax=2.3, edge_floor=0.3, loose=True):
    out = []; row = 0; y = 8.0
    while y < 196:
        x = 100 - S * 40 + (S / 2 if row % 2 else 0)      # grid is symmetric about the body axis
        while x < 200:
            if x > 0 and inside(x, y):
                e = edge_dist(x, y)
                k_edge = max(edge_floor, min(1.0, e / 5.0))            # small at the outline
                k_bone = 1 - 0.55 * smooth(bone_dist(x, y) / 34.0)      # bold along body and wing bones
                k_tip = 1 - 0.3 * smooth((abs(x - 100) - 45) / 50.0)    # lighter toward the wing tips
                r = rmax * k_edge * k_bone * k_tip
                if r > 0.28: out.append((x, y, r))
            x += S
        y += S * 0.866; row += 1
    if loose:                                                  # dots drifting off each feather tip
        for tx, ty in TIPS:
            dx, dy = tx - 100, ty - 78; n = math.hypot(dx, dy); dx /= n; dy /= n
            for step, rr in ((5.5, .42), (11.5, .30), (18.5, .19)):
                for sx in (1, -1):
                    px = 100 + sx * (tx - 100 + dx * step); py = ty + dy * step
                    if 0.5 < px < 199.5 and py > 0.5: out.append((px, py, rmax * rr))
    return out


def circles(d, k=1.0, ox=0.0, oy=0.0):
    return "".join(f'<circle cx="{(x + ox) * k:.1f}" cy="{(y + oy) * k:.1f}" r="{r * k:.2f}"/>' for x, y, r in d)


def read(p):
    with open(p) as f: return f.read()


def write(p, s):
    with open(p, "w") as f: f.write(s)
    print("wrote", os.path.relpath(p, HERE))


def swap_mark(svg, d):
    """Replace the dot group of a v1 file with new dots; the wordmark outlines stay untouched."""
    new, n = re.subn(r'(<g fill="[^"]+" transform="[^"]+">)(?:<circle [^>]+/>)+(</g>)',
                     lambda m: m.group(1) + circles(d) + m.group(2), svg)
    assert n >= 1, "no mark group found"
    return new


def text_paths(svg):
    return "".join(re.findall(r'<path fill="[^"]+" d="[^"]+"/>', svg))


FULL = dots()                        # print / large sizes
MID = dots(S=7.4, rmax=3.3, edge_floor=0.42, loose=False)      # website header (about 52px tall)
SMALL = dots(S=11.0, rmax=4.7, edge_floor=0.5, loose=False)    # favicon
print(len(FULL), "dots full,", len(MID), "header,", len(SMALL), "favicon")

# ---- brand files in docs/logo ----
for name in ("limitless-mark", "limitless-logo-horizontal", "limitless-logo-stacked"):
    for suf in ("", "-reversed"):
        p = os.path.join(HERE, name + suf + ".svg")
        s = swap_mark(read(p), FULL)
        # horizontal lockup: divider trimmed to the height of the wordmark block
        s = re.sub(r'<rect x="162" y="30" width="1" height="90"', '<rect x="162" y="41" width="1" height="72"', s)
        write(p, s)

# ---- website assets ----
hp = os.path.join(ASSETS, "logo-header.svg")
h = read(hp)
k = 0.62
h, n = re.subn(r'<g fill="#fff">(?:<circle [^>]+/>)+</g>', '<g fill="#fff">' + circles(MID, k, 0, -4) + '</g>', h)
assert n == 1
h = re.sub(r'(<rect x="\d+" y=")22(" width="1" height=")76(")', r'\g<1>30\g<2>62\g<3>', h)
write(hp, h)
write(os.path.join(ASSETS, "logo-mark.svg"),
      f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><g fill="#fff">{circles(FULL)}</g></svg>')
write(os.path.join(ASSETS, "favicon.svg"),
      f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" rx="52" fill="{BG}"/>'
      f'<g fill="#fff" transform="translate(27,26) scale(.93)">{circles(SMALL)}</g></svg>')

# ---- pages to screenshot: social image, square logo, preview sheet ----
stacked_txt = text_paths(read(os.path.join(HERE, "limitless-logo-stacked-reversed.svg")))
horiz = lambda suf: re.sub(r'^<svg[^>]*>|</svg>$', '', read(os.path.join(HERE, "limitless-logo-horizontal" + suf + ".svg")))
page = lambda w, hgt, body, bg: (f'<!doctype html><meta charset=utf-8><body style="margin:0;background:{bg}">'
                                 f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {hgt}" width="{w}" height="{hgt}">{body}</svg>')
write(os.path.join(HERE, "_og.html"), page(1200, 630,
      f'<rect width="1200" height="630" fill="{BG}"/><g fill="#fff" transform="translate(470,48) scale(1.3)">{circles(FULL)}</g>'
      f'<g transform="translate(232,58) scale(1.6)">{stacked_txt}</g>', BG))
write(os.path.join(HERE, "_square.html"), page(512, 512,
      f'<rect width="512" height="512" fill="{BG}"/><g fill="#fff" transform="translate(56,58) scale(2)">{circles(FULL)}</g>', BG))
m = lambda d, c, x, y, s: f'<g fill="{c}" transform="translate({x},{y}) scale({s})">{circles(d)}</g>'
sheet = (f'<rect width="1200" height="820" fill="#fff"/><rect y="410" width="1200" height="410" fill="{BG}"/>'
         f'<g transform="translate(40,120) scale(1.1)">{horiz("")}</g><g transform="translate(40,530) scale(1.1)">{re.sub(r"<rect width=.[0-9]+. height=.[0-9]+. fill=.#0B1F1E./>", "", horiz("-reversed"))}</g>'
         + m(FULL, INK, 800, 60, 1.4) + m(MID, INK, 1090, 150, .32) + m(SMALL, INK, 1090, 250, .16)
         + m(FULL, W, 800, 470, 1.4) + m(MID, W, 1090, 560, .32) + m(SMALL, W, 1090, 660, .16))
write(os.path.join(HERE, "_sheet.html"), page(1200, 820, sheet, "#fff"))
