"""Triidenx logo: clean vector redraw of the owner's chosen design (reference/triidenx-reference.png).
Hexagon frame broken on both sides, broken gold inner hexagon, outlined T bar over a figure-8 knot
whose waist is crossed by one dark and one gold diagonal, small hexagon in the lower loop.
Wordmark uses Jost (OFL, the site's own font) embedded in the SVG, so files render anywhere.
Run from the repo root:  python3 docs/logo/gen_triidenx.py   (then docs/logo/render.sh for the PNGs)
"""
import base64, os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
LOGO = os.path.join(ROOT, "docs", "logo")
ASSETS = os.path.join(ROOT, "src", "assets")

INK = "#2B3640"        # slate, on light
GOLD = "#C59A45"       # gold, on light
INK_R = "#EEF2F1"      # off-white, on dark
GOLD_R = "#E3B866"     # gold, on dark
NIGHT = "#08181D"      # site's dark background

FONT_B64 = base64.b64encode(open(os.path.join(ASSETS, "fonts", "jost.woff2"), "rb").read()).decode()
FONT_CSS = ("<style>@font-face{font-family:TxJost;src:url(data:font/woff2;base64," + FONT_B64 +
            ") format('woff2');font-weight:100 900}</style>")


def mark(ink, gold, sw=6.5, gw=5.5):
    """The emblem in a 200 x 200 box."""
    dark = [
        # outer hexagon, broken on both sides by a short inward stub
        "M100 6L181.4 53V100H157", "M181.4 112V147L100 194L18.6 147V112", "M100 6L18.6 53V100H43",
        # T bar (outlined)
        "M58 38H142V58H58Z",
        # pillars under the bar; the inner pair closes into the T stem
        "M72 58V76", "M128 58V76", "M90 58V70L100 76L110 70V58",
        # dark diagonal of the knot's waist
        "M72 76L140 116",
        # lower loop and its inner hexagon
        "M60 116V150L100 174L140 150V116",
        "M100 118L119 129V151L100 162L81 151V129Z",
    ]
    golden = [
        # gold diagonal of the waist (crosses over the dark one)
        "M128 76L60 116",
        # broken inner hexagon: four brackets, open at the sides, top and bottom
        "M149.4 52.5L165.8 62V92", "M165.8 108V138L149.4 147.5",
        "M50.6 52.5L34.2 62V92", "M34.2 108V138L50.6 147.5",
    ]
    d = "".join(f'<path d="{p}"/>' for p in dark)
    g = "".join(f'<path d="{p}"/>' for p in golden)
    return (f'<g fill="none" stroke-linecap="square" stroke-linejoin="miter">'
            f'<g stroke="{ink}" stroke-width="{sw}">{d}</g><g stroke="{gold}" stroke-width="{gw}">{g}</g></g>')


def svg(w, h, body, bg=None, font=False):
    r = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
            f'{FONT_CSS if font else ""}{r}{body}</svg>')


def words(x, y1, w1, size1, y2, w2, size2, ink, sub, anchor="middle"):
    """TRIIDENX over IT SOLUTIONS; textLength pins each line to an exact width."""
    return (f'<text x="{x}" y="{y1}" text-anchor="{anchor}" textLength="{w1}" lengthAdjust="spacingAndGlyphs" '
            f'font-family="TxJost,Jost,sans-serif" font-weight="600" font-size="{size1}" fill="{ink}">TRIIDENX</text>'
            f'<text x="{x}" y="{y2}" text-anchor="{anchor}" textLength="{w2}" lengthAdjust="spacing" '
            f'font-family="TxJost,Jost,sans-serif" font-weight="500" font-size="{size2}" fill="{sub}">IT SOLUTIONS</text>')


def stacked(ink, gold, bg=None):
    body = f'<g transform="translate(130,24)">{mark(ink, gold)}</g>' + words(230, 292, 300, 64, 334, 230, 24, ink, ink)
    return svg(460, 360, body, bg, font=True)


def horizontal(ink, gold, bg=None):
    body = (f'<g transform="translate(14,14) scale(.66)">{mark(ink, gold)}</g>'
            + words(166, 82, 300, 60, 120, 296, 21, ink, ink, anchor="start"))
    return svg(480, 160, body, bg, font=True)


def mark_only(ink, gold, bg=None, size=200):
    return svg(size, size, f'<g transform="scale({size / 200})">{mark(ink, gold)}</g>', bg)


def write(path, s):
    with open(path, "w") as f: f.write(s)
    print("wrote", os.path.relpath(path, ROOT))


if __name__ == "__main__":
    J = os.path.join
    for suf, ink, gold, bg in (("", INK, GOLD, None), ("-reversed", INK_R, GOLD_R, NIGHT)):
        write(J(LOGO, f"triidenx-logo-stacked{suf}.svg"), stacked(ink, gold, bg))
        write(J(LOGO, f"triidenx-logo-horizontal{suf}.svg"), horizontal(ink, gold, bg))
        write(J(LOGO, f"triidenx-mark{suf}.svg"), mark_only(ink, gold, bg))

    # website: header mark (transparent, for the dark header) and favicon (heavier strokes for 16-32px)
    write(J(ASSETS, "logo-mark.svg"), mark_only(INK_R, GOLD_R))
    write(J(ASSETS, "favicon.svg"), svg(240, 240, f'<rect width="240" height="240" rx="52" fill="{NIGHT}"/>'
                                                   f'<g transform="translate(20,20)">{mark(INK_R, GOLD_R, sw=9, gw=8)}</g>'))

    # pages that render.sh screenshots into PNGs
    page = lambda w, h, inner: (f'<!doctype html><meta charset=utf-8><body style="margin:0">'
                                f'{svg(w, h, inner, font=True)}')
    write(J(LOGO, "_og.html"), page(1200, 630, f'<rect width="1200" height="630" fill="{NIGHT}"/>'
                                    f'<g transform="translate(480,70) scale(1.2)">{mark(INK_R, GOLD_R)}</g>'
                                    + words(600, 412, 560, 116, 482, 420, 42, INK_R, GOLD_R)))
    write(J(LOGO, "_square.html"), page(512, 512, f'<rect width="512" height="512" fill="{NIGHT}"/>'
                                        f'<g transform="translate(76,76) scale(1.8)">{mark(INK_R, GOLD_R)}</g>'))
    fav = lambda x, y, s: (f'<g transform="translate({x},{y}) scale({s / 240})"><rect width="240" height="240" rx="52" fill="{NIGHT}"/>'
                           f'<g transform="translate(20,20)">{mark(INK_R, GOLD_R, sw=9, gw=8)}</g></g>')
    ref = os.path.join(LOGO, "reference", "triidenx-reference.png")
    sheet = (f'<rect width="1400" height="760" fill="#F6F7F7"/><rect x="700" width="700" height="760" fill="{NIGHT}"/>'
             f'<image href="file://{ref}" x="20" y="20" width="300" height="300"/>'
             f'<text x="170" y="340" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#888">your image</text>'
             f'<g transform="translate(340,10) scale(.68)">{stacked(INK, GOLD)[stacked(INK, GOLD).index(">") + 1:-6]}</g>'
             f'<text x="497" y="340" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#888">vector redraw</text>'
             f'<g transform="translate(40,400)">{horizontal(INK, GOLD)[horizontal(INK, GOLD).index(">") + 1:-6]}</g>'
             f'<g transform="translate(750,40) scale(.9)">{stacked(INK_R, GOLD_R)[stacked(INK_R, GOLD_R).index(">") + 1:-6]}</g>'
             f'<g transform="translate(740,400)">{horizontal(INK_R, GOLD_R)[horizontal(INK_R, GOLD_R).index(">") + 1:-6]}</g>'
             + fav(760, 600, 128) + fav(920, 632, 64) + fav(1010, 648, 32) + fav(1060, 656, 16)
             + f'<g transform="translate(40,600)"><g transform="scale(.2)">{mark(INK, GOLD)}</g></g>'
             + f'<g transform="translate(100,610) scale(.11)">{mark(INK, GOLD)}</g>')
    write(J(LOGO, "_sheet.html"), page(1400, 760, sheet))
