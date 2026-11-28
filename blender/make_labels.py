"""
Generates BUBBLOE can label artwork as flat wrap textures.

    python blender/make_labels.py

Outputs public/textures/label-<slug>.png, one per flavour.

DIELINE
-------
Built to the same 250 ml sleek can that blender/build_assets.py models:

    body diameter   53 mm  ->  wrap width = pi * 53 = 166.5 mm
    label band      88 mm   (z 12 mm to 100 mm on the model)
    aspect          166.5 : 88 = 1.892 : 1

The texture is 2048 x 1082 px, which holds that aspect exactly, so the art
wraps without horizontal stretch.

SEAM
----
The wrap closes at x = 0 / x = width. Everything that must stay readable sits
in the middle of the sheet and every band runs full width, so the two edges
meet cleanly.

WHAT IS AND IS NOT ON THE LABEL
-------------------------------
On it: brand name, flavour name, "ENERGY DRINK" descriptor, 250 ml volume.
Deliberately NOT on it: caffeine, calories, sugar, ingredients, or any health
claim. Those values are still unverified (see TECHNICAL-AUDIT 4.1), and
printing an unverified figure onto packaging is exactly the invented claim the
brief rules out. They go on once REQ-09 / REQ-10 land.

TYPEFACE
--------
Rendered with Arial Black, which is present on this machine and is a close
match for Archivo Black, the face the site itself uses. For production
artwork, re-render with the real Archivo Black TTF so pack and web match.
"""

import os

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "textures")

W, H = 2048, 1082

CHARCOAL = (18, 16, 15)
ENERGY = (255, 74, 18)

# Names and hex come from prisma/seed.ts. Nothing here is invented.
FLAVOURS = [
    ("pure-vanilla", "PURE VANILLA", (255, 253, 208)),
    ("peach-surge", "PEACH SURGE", (255, 218, 185)),
    ("minty-motion", "MINTY MOTION", (152, 255, 237)),
    ("berry-blast", "BERRY BLAST", (216, 180, 254)),
]

FONT_PATH = r"C:\Windows\Fonts\ariblk.ttf"
FONT_FALLBACK = r"C:\Windows\Fonts\arialbd.ttf"


def font(size: int):
    for path in (FONT_PATH, FONT_FALLBACK):
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def tracked_text(draw, xy, text, fnt, fill, tracking=0):
    """PIL has no letter-spacing, so glyphs are placed one at a time."""
    widths = [draw.textlength(ch, font=fnt) for ch in text]
    total = sum(widths) + tracking * max(len(text) - 1, 0)
    x, y = xy
    x -= total / 2
    for ch, w in zip(text, widths):
        draw.text((x, y), ch, font=fnt, fill=fill)
        x += w + tracking
    return total


def shade(base, factor):
    return tuple(max(0, min(255, int(c * factor))) for c in base)


def build(slug: str, name: str, colour) -> str:
    img = Image.new("RGB", (W, H), colour)
    d = ImageDraw.Draw(img)

    # Vertical gradient: a flat fill reads as plastic once wrapped on a cylinder.
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=shade(colour, 1.04 - 0.16 * t))

    # Dark band carrying the wordmark.
    band_top, band_bot = int(H * 0.30), int(H * 0.62)
    d.rectangle([0, band_top, W, band_bot], fill=CHARCOAL)
    d.rectangle([0, band_top - 7, W, band_top - 2], fill=ENERGY)

    # Wordmark, knocked out of the band in the flavour colour.
    tracked_text(d, (W / 2, band_top + 48), "BUBBLOE", font(188), colour, tracking=10)

    # Descriptor above the band.
    tracked_text(d, (W / 2, band_top - 92), "ENERGY DRINK", font(44),
                 shade(colour, 0.42), tracking=22)

    # Flavour name below the band.
    tracked_text(d, (W / 2, band_bot + 54), name, font(92), CHARCOAL, tracking=14)

    # Volume, bottom centre, clear of the seam.
    tracked_text(d, (W / 2, H - 112), "250 ml e", font(40), shade(colour, 0.45), tracking=8)

    # Hairlines; these run full width so they tile across the seam.
    d.rectangle([0, 26, W, 30], fill=shade(colour, 0.55))
    d.rectangle([0, H - 32, W, H - 28], fill=shade(colour, 0.55))

    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, f"label-{slug}.png")
    img.save(path, "PNG", optimize=True)
    return path


def main() -> None:
    for slug, name, colour in FLAVOURS:
        p = build(slug, name, colour)
        print(f"LABEL {slug} -> {os.path.getsize(p) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
