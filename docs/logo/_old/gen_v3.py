"""Logo v3: soaring eagle. Solid head, body and wing arms; every feather is a string of dots
that shrinks toward its tip; amber beak. Wordmark set in Josefin Sans (OFL, in _font/),
converted to outlines here with a small built-in TrueType reader (no dependencies).
Run from docs/logo:  python3 gen_v3.py   then screenshot the _*.html pages (see render.sh).
"""
import math, os, struct

INK = "#14524F"; BG = "#0B1F1E"; WHITE = "#FFFFFF"
AMBER_ON_DARK = "#FFC15A"; AMBER_ON_LIGHT = "#D9951F"
HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, "..", "..", "src", "assets")
CX = 110.0  # body axis; the bird is drawn in a 220-wide box


# ------------------------------------------------------------------ tiny TrueType reader
class TTF:
    def __init__(s, path):
        d = open(path, "rb").read(); s.d = d
        n = struct.unpack(">H", d[4:6])[0]
        s.t = {d[12 + 16 * i:16 + 16 * i].decode(): struct.unpack(">II", d[20 + 16 * i:28 + 16 * i]) for i in range(n)}
        h = s.t["head"][0]
        s.upm = struct.unpack(">H", d[h + 18:h + 20])[0]
        locfmt = struct.unpack(">h", d[h + 50:h + 52])[0]
        ng = struct.unpack(">H", d[s.t["maxp"][0] + 4:s.t["maxp"][0] + 6])[0]
        s.nhm = struct.unpack(">H", d[s.t["hhea"][0] + 34:s.t["hhea"][0] + 36])[0]
        lo = s.t["loca"][0]
        s.loca = ([2 * x for x in struct.unpack(">%dH" % (ng + 1), d[lo:lo + 2 * (ng + 1)])] if locfmt == 0
                  else list(struct.unpack(">%dI" % (ng + 1), d[lo:lo + 4 * (ng + 1)])))
        s.cmap = s._cmap()

    def _cmap(s):
        d = s.d; o = s.t["cmap"][0]; n = struct.unpack(">H", d[o + 2:o + 4])[0]; b = None
        for i in range(n):
            pid, eid, off = struct.unpack(">HHI", d[o + 4 + 8 * i:o + 12 + 8 * i])
            if struct.unpack(">H", d[o + off:o + off + 2])[0] == 4: b = o + off; break
        assert b, "no format-4 cmap"
        sx2 = struct.unpack(">H", d[b + 6:b + 8])[0]; sc = sx2 // 2
        end = struct.unpack(">%dH" % sc, d[b + 14:b + 14 + sx2]); p = b + 14 + sx2 + 2
        start = struct.unpack(">%dH" % sc, d[p:p + sx2]); p += sx2
        delta = struct.unpack(">%dh" % sc, d[p:p + sx2]); p += sx2
        ro = struct.unpack(">%dH" % sc, d[p:p + sx2]); m = {}
        for i in range(sc):
            for c in range(start[i], end[i] + 1):
                if c == 0xFFFF: continue
                if ro[i] == 0: g = (c + delta[i]) & 0xFFFF
                else:
                    a = p + 2 * i + ro[i] + 2 * (c - start[i]); g = struct.unpack(">H", d[a:a + 2])[0]
                    if g: g = (g + delta[i]) & 0xFFFF
                m[c] = g
        return m

    def adv(s, g):
        o = s.t["hmtx"][0]; i = min(g, s.nhm - 1)
        return struct.unpack(">H", s.d[o + 4 * i:o + 4 * i + 2])[0]

    def contours(s, g):
        d = s.d; o = s.t["glyf"][0] + s.loca[g]
        if s.loca[g + 1] == s.loca[g]: return []
        nc = struct.unpack(">h", d[o:o + 2])[0]; assert nc >= 0, "composite glyph not supported"
        p = o + 10; ends = struct.unpack(">%dH" % nc, d[p:p + 2 * nc]); p += 2 * nc
        p += 2 + struct.unpack(">H", d[p:p + 2])[0]
        npts = ends[-1] + 1; flags = []
        while len(flags) < npts:
            f = d[p]; p += 1; flags.append(f)
            if f & 8: r = d[p]; p += 1; flags.extend([f] * r)
        xs = []; x = 0
        for f in flags:
            if f & 2: v = d[p]; p += 1; x += v if f & 16 else -v
            elif not f & 16: x += struct.unpack(">h", d[p:p + 2])[0]; p += 2
            xs.append(x)
        ys = []; y = 0
        for f in flags:
            if f & 4: v = d[p]; p += 1; y += v if f & 32 else -v
            elif not f & 32: y += struct.unpack(">h", d[p:p + 2])[0]; p += 2
            ys.append(y)
        out = []; st = 0
        for e in ends:
            out.append([(xs[i], ys[i], flags[i] & 1) for i in range(st, e + 1)]); st = e + 1
        return out


def contour_path(pts, tx):
    if any(p[2] for p in pts):
        i0 = next(i for i, p in enumerate(pts) if p[2]); seq = pts[i0 + 1:] + pts[:i0 + 1]; start = pts[i0][:2]
    else:
        seq = pts; start = ((pts[0][0] + pts[-1][0]) / 2, (pts[0][1] + pts[-1][1]) / 2)
    out = ["M%.2f %.2f" % tx(*start)]; ctrl = None
    for x, y, on in seq:
        if on:
            out.append(("L%.2f %.2f" % tx(x, y)) if ctrl is None else ("Q%.2f %.2f %.2f %.2f" % (tx(*ctrl) + tx(x, y))))
            ctrl = None
        else:
            if ctrl is not None:
                out.append("Q%.2f %.2f %.2f %.2f" % (tx(*ctrl) + tx((ctrl[0] + x) / 2, (ctrl[1] + y) / 2)))
            ctrl = (x, y)
    if ctrl is not None: out.append("Q%.2f %.2f %.2f %.2f" % (tx(*ctrl) + tx(*start)))
    return "".join(out) + "Z"


FONT = TTF(os.path.join(HERE, "_font", "JosefinSans-Light.ttf"))


def text_width(s, size, track):
    k = size / FONT.upm
    return sum(FONT.adv(FONT.cmap[ord(c)]) for c in s) * k + track * size * (len(s) - 1)


def text(s, size, x, y, color, track=None, width=None, anchor="start", bold=0.0):
    """Outlined text. `width` justifies the string to an exact width by adjusting the tracking.
    `bold` thickens the letters with a same-colour outline (in user units)."""
    k = size / FONT.upm
    if width is not None:
        track = (width - sum(FONT.adv(FONT.cmap[ord(c)]) for c in s) * k) / (size * (len(s) - 1))
    total = text_width(s, size, track)
    cx = x - (total / 2 if anchor == "middle" else 0); out = []
    for ch in s:
        g = FONT.cmap[ord(ch)]
        if ch != " ":
            for c in FONT.contours(g):
                out.append(contour_path(c, lambda px, py, cx=cx: (cx + px * k, y - py * k)))
        cx += FONT.adv(g) * k + track * size
    st = f' stroke="{color}" stroke-width="{bold:.2f}" stroke-linejoin="round"' if bold else ""
    return f'<path fill="{color}"{st} d="{"".join(out)}"/>', total


# ------------------------------------------------------------------ the eagle
def mir(p): return (2 * CX - p[0], p[1])


ARM_TOP = [(126, 41), (142, 36), (158, 31), (172, 27)]            # leading edge of the right wing arm
ARM_END = [(178, 30.5), (177, 34)]                                 # wrist
ARM_UNDER = [(162, 40.5), (148, 48), (135, 53), (124, 58)]          # underside back to the body
TORSO_R = [(121, 72), (117, 88), (110, 98)]
HEAD_R = [(111, 20), (116, 22), (119, 28), (118, 36), (116, 43)]  # crown, back of head, neck
HEAD_L = [(104, 43), (103, 39), (100.5, 36.5), (101, 28), (104, 22), (108, 20)]  # throat, beak root, brow
RIGHT = HEAD_R + ARM_TOP + ARM_END + ARM_UNDER + TORSO_R
LEFT = [mir(p) for p in reversed(ARM_TOP + ARM_END + ARM_UNDER + TORSO_R[:-1])]
CORE = RIGHT + LEFT + HEAD_L
BEAK = [(101, 28), (96, 28.4), (92.6, 31.2), (91, 35.6), (91.4, 40.6), (94.6, 37.2), (100.5, 36.5)]
EYE = (106.6, 28.4, 1.5)


def bez(p0, p1, bend, n=60):
    """Points along a gently curved feather axis from p0 to p1."""
    mx, my = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]; L = math.hypot(dx, dy)
    c = (mx - dy / L * bend, my + dx / L * bend)
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0],
             (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1]) for t in [i / n for i in range(n + 1)]]


def string(p0, p1, r0, r1, bend=0.0, spread=1.0):
    """A feather: dots along the axis, touching near the base, shrinking and spacing out toward the tip."""
    pts = bez(p0, p1, bend); cum = [0.0]
    for a, b in zip(pts, pts[1:]): cum.append(cum[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    L = cum[-1]; out = []; s = 0.0
    while s <= L:
        u = s / L; r = r0 + (r1 - r0) * u ** 0.85
        i = min(range(len(cum)), key=lambda j: abs(cum[j] - s))
        out.append((pts[i][0], pts[i][1], r))
        s += r * (1.8 + 1.0 * u * spread)
    return out


def feathers(scale=1.0, n_prim=6, n_sec=9, n_tail=5):
    d = []
    # primaries: fan out from the wrist, tips swept up
    lerp = lambda t: (124 + (175 - 124) * t, 50 + (32 - 50) * t)       # centre line of the wing arm
    bases = [lerp(t) for t in (.62, .72, .82, .92, 1.0, .90)]           # feathers root along the outer arm
    tips = [(180, 2), (196, 4), (209, 14), (217, 29), (218, 47), (210, 63)]
    idx = [round(i * 5 / (n_prim - 1)) for i in range(n_prim)]
    for j in idx:
        d += string(bases[j], tips[j], 3.5 * scale, 1.0 * scale, bend=-2.5 + j * 0.4)
    # secondaries: hang from the arm close enough to read as one wing surface, shorter toward the body
    for i in range(n_sec):
        t = i / (n_sec - 1)
        bx, by = 160 + (126 - 160) * t, 43.5 + (57.5 - 43.5) * t
        ang = math.radians(40 + (86 - 40) * t); ln = 44 + (24 - 44) * t
        d += string((bx, by), (bx + math.cos(ang) * ln, by + math.sin(ang) * ln), 3.9 * scale, 0.9 * scale, bend=2.0)
    wing = d + [(2 * CX - x, y, r) for x, y, r in d]
    # tail fan
    tail = []
    for i in range(n_tail):
        a = math.radians(90 + (i - (n_tail - 1) / 2) * (60 / (n_tail - 1)))
        tail += string((CX, 84), (CX + math.cos(a) * 44, 84 + math.sin(a) * 44), 3.3 * scale, 1.0 * scale)
    return wing + tail


def poly(pts): return "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + "Z"


def circle_path(cx, cy, r):
    return f"M{cx - r:.2f} {cy:.2f}a{r:.2f} {r:.2f} 0 1 0 {2 * r:.2f} 0a{r:.2f} {r:.2f} 0 1 0 {-2 * r:.2f} 0Z"


def mark(color, accent=None, **kw):
    """Returns (svg fragment, bbox). `accent` colours the beak; None keeps the mark one colour."""
    f = feathers(**kw)
    dots = "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}"/>' for x, y, r in f)
    core = (f'<path fill-rule="evenodd" stroke="{color}" stroke-width="1.4" stroke-linejoin="round" '
            f'd="{poly(CORE)}{circle_path(*EYE)}"/>')
    bc = accent or color
    beak = f'<path fill="{bc}" stroke="{bc}" stroke-width="1" stroke-linejoin="round" d="{poly(BEAK)}"/>'
    xs = [x - r for x, y, r in f] + [x + r for x, y, r in f] + [p[0] for p in CORE + BEAK]
    ys = [y - r for x, y, r in f] + [y + r for x, y, r in f] + [p[1] for p in CORE + BEAK]
    return f'<g fill="{color}">{core}{dots}</g>{beak}', (min(xs), min(ys), max(xs), max(ys))


def place(frag, bbox, x, y, h=None, w=None):
    """Scale the mark to height h (or width w) with its top-left corner at (x, y)."""
    x0, y0, x1, y1 = bbox
    k = h / (y1 - y0) if h else w / (x1 - x0)
    return f'<g transform="translate({x - x0 * k:.2f},{y - y0 * k:.2f}) scale({k:.4f})">{frag}</g>', (x1 - x0) * k, (y1 - y0) * k


def svg(w, h, body, bg=None):
    r = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}">{r}{body}</svg>'


def horizontal(color, accent, bg=None, pad=14, mark_h=92, size=44, sub=14.5, **kw):
    H = mark_h + 2 * pad
    m, mw, mh = place(*mark(color, accent, **kw), pad, pad, h=mark_h)
    tx = pad + mw + 44
    cap = 0.70 * size; gap = 15; block = cap + gap + 0.70 * sub
    top = (H - block) / 2
    t1, w1 = text("LIMITLESS", size, tx, top + cap, color, track=0.30, bold=size * 0.022)
    t2, _ = text("IT SOLUTIONS", sub, tx, top + block, color, width=w1 - 1, bold=sub * 0.03)
    div = f'<rect x="{pad + mw + 21:.1f}" y="{top - 4:.1f}" width="1.2" height="{block + 8:.1f}" fill="{color}" opacity=".55"/>'
    return svg(tx + w1 + pad, H, m + div + t1 + t2, bg)


def stacked(color, accent, bg=None):
    Wd, pad = 420, 30
    m, mw, mh = place(*mark(color, accent), (Wd - 250) / 2, pad, w=250)
    y1 = pad + mh + 62
    t1, w1 = text("LIMITLESS", 40, Wd / 2, y1, color, track=0.30, anchor="middle", bold=0.9)
    t2, _ = text("IT SOLUTIONS", 13.5, Wd / 2 - w1 / 2, y1 + 28, color, width=w1 - 1, bold=0.4)
    return svg(Wd, y1 + 28 + pad, m + t1 + t2, bg)


def mark_only(color, accent, bg=None, size=240, **kw):
    m, mw, mh = place(*mark(color, accent, **kw), size * 0.07, 0, w=size * 0.86)
    frag = m.replace('translate(', 'translate(', 1)
    return svg(size, size, f'<g transform="translate(0,{(size - mh) / 2:.1f})">{frag}</g>', bg)


def write(p, s):
    with open(p, "w") as f: f.write(s)
    print("wrote", os.path.relpath(p, HERE))


if __name__ == "__main__":
    L = os.path.join
    for suf, c, a, bg in (("", INK, AMBER_ON_LIGHT, None), ("-reversed", WHITE, AMBER_ON_DARK, BG), ("-mono", INK, None, None)):
        write(L(HERE, f"limitless-logo-horizontal{suf}.svg"), horizontal(c, a, bg))
        write(L(HERE, f"limitless-logo-stacked{suf}.svg"), stacked(c, a, bg))
        write(L(HERE, f"limitless-mark{suf}.svg"), mark_only(c, a, bg))

    # website: header (white on transparent, amber beak), mark, favicon (fewer, larger dots)
    write(L(ASSETS, "logo-header.svg"), horizontal(WHITE, AMBER_ON_DARK, None, pad=6, mark_h=96, size=46, sub=15,
                                                   scale=1.12, n_sec=7))
    write(L(ASSETS, "logo-mark.svg"), mark_only(WHITE, AMBER_ON_DARK))
    fm, fw, fh = place(*mark(WHITE, AMBER_ON_DARK, scale=1.5, n_prim=4, n_sec=4, n_tail=3), 22, 0, w=196)
    write(L(ASSETS, "favicon.svg"), svg(240, 240, f'<rect width="240" height="240" rx="52" fill="{BG}"/>'
                                                  f'<g transform="translate(0,{(240 - fh) / 2:.1f})">{fm}</g>'))

    # pages to screenshot
    page = lambda w, h, body, bg: f'<!doctype html><meta charset=utf-8><body style="margin:0;background:{bg}">{svg(w, h, body)}'
    inner = lambda s: s.split(">", 1)[1].rsplit("</svg>", 1)[0]
    om, omw, omh = place(*mark(WHITE, AMBER_ON_DARK), 420, 96, w=360)
    t1, w1 = text("LIMITLESS", 62, 600, 96 + omh + 104, WHITE, track=0.30, anchor="middle", bold=1.4)
    t2, _ = text("IT SOLUTIONS", 21, 600 - w1 / 2, 96 + omh + 150, WHITE, width=w1 - 1, bold=0.6)
    write(L(HERE, "_og.html"), page(1200, 630, f'<rect width="1200" height="630" fill="{BG}"/>{om}{t1}{t2}', BG))
    sm, smw, smh = place(*mark(WHITE, AMBER_ON_DARK), 56, 0, w=400)
    write(L(HERE, "_square.html"), page(512, 512, f'<rect width="512" height="512" fill="{BG}"/><g transform="translate(0,{(512 - smh) / 2:.1f})">{sm}</g>', BG))
    big = lambda c, a, x, y, w, **kw: place(*mark(c, a, **kw), x, y, w=w)[0]
    fav = lambda x, y, s: f'<g transform="translate({x},{y}) scale({s / 240})"><rect width="240" height="240" rx="52" fill="{BG}" stroke="#2a4a48" stroke-width="3"/><g transform="translate(0,{(240 - fh) / 2:.1f})">{fm}</g></g>'
    sheet = (f'<rect width="1200" height="820" fill="#fff"/><rect y="410" width="1200" height="410" fill="{BG}"/>'
             f'<g transform="translate(40,60) scale(1.25)">{inner(horizontal(INK, AMBER_ON_LIGHT))}</g>'
             f'<g transform="translate(40,470) scale(1.25)">{inner(horizontal(WHITE, AMBER_ON_DARK))}</g>'
             f'<g transform="translate(40,250) scale(.5)">{inner(horizontal(INK, AMBER_ON_LIGHT))}</g>'
             f'<g transform="translate(40,660) scale(.5)">{inner(horizontal(WHITE, AMBER_ON_DARK, None, pad=6, mark_h=96, size=46, sub=15, scale=1.12, n_sec=7))}</g>'
             + big(INK, AMBER_ON_LIGHT, 760, 70, 400) + big(WHITE, AMBER_ON_DARK, 760, 480, 400)
             + fav(420, 250, 96) + fav(540, 282, 48) + fav(610, 298, 32) + fav(660, 306, 16)
             + fav(420, 660, 96) + fav(540, 692, 48) + fav(610, 708, 32) + fav(660, 716, 16))
    write(L(HERE, "_sheet.html"), page(1200, 820, sheet, "#fff"))
