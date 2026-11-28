"""
Cuts the cans out of the product renders and writes transparent PNGs.

    python blender/cutout_cans.py

Reads  public/images/<flavour>.png   (can on a busy swirl background)
Writes public/images/can-<slug>.png  (same can, transparent background)

The originals are left untouched.

WHY THIS APPROACH

Colour keying does not work on these images: the background is an orange or
mint swirl in the same hue family as the can, so any tolerance wide enough to
clear the background also eats the product.

Instead the mask is built from the can's own silhouette. The exact profile is
known - it is the same shape blender/build_assets.py lathes for the 3D model -
so the outline is reconstructed analytically rather than guessed from pixels.
That gives a clean, repeatable edge with no halo.

The edge is feathered slightly so the cutout composites smoothly instead of
showing a hard aliased border.
"""

import os

import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMAGES = os.path.join(ROOT, "public", "images")

# Can bounds measured in each 1024x1024 render: silhouette edges at mid
# height, then the very top and bottom of the can including its rims.
# Read off a calibration overlay rather than estimated: the body spans
# x 346..676 (an earlier guess of 332..692 sat outside the can and let the
# swirl bleed into the cutout), the lid rim starts at y 138 and the base
# finishes at y 878.
SOURCES = [
    ("pure-vanilla", "vanilla.png", 346, 676, 138, 878),
    ("peach-surge", "peach.png", 346, 676, 138, 878),
    ("minty-motion", "mint.png", 346, 676, 138, 878),
    ("berry-blast", "berryblast.png", 346, 676, 138, 878),
]

# Silhouette as (height fraction from the base, radius as a fraction of the
# body radius). Mirrors the lathe profile in build_assets.py: domed base,
# long straight body, short fast shoulder, neck, lid.
PROFILE = [
    (0.000, 0.62),
    (0.004, 0.90),
    (0.014, 1.00),
    (0.030, 1.00),
    (0.850, 1.00),
    (0.895, 0.985),
    (0.930, 0.925),
    (0.958, 0.845),
    (0.975, 0.820),
    (0.990, 0.812),
    (1.000, 0.780),
]


def radius_at(height_fraction: float) -> float:
    """Linear interpolation along the profile."""
    if height_fraction <= PROFILE[0][0]:
        return PROFILE[0][1]
    if height_fraction >= PROFILE[-1][0]:
        return PROFILE[-1][1]
    for (h0, r0), (h1, r1) in zip(PROFILE, PROFILE[1:]):
        if h0 <= height_fraction <= h1:
            span = h1 - h0
            t = 0.0 if span == 0 else (height_fraction - h0) / span
            return r0 + (r1 - r0) * t
    return PROFILE[-1][1]


def build_mask(width: int, height: int, x0: int, x1: int, y0: int, y1: int) -> Image.Image:
    cx = (x0 + x1) / 2.0
    body_r = (x1 - x0) / 2.0

    mask = np.zeros((height, width), dtype=np.uint8)
    for y in range(max(0, y0), min(height, y1)):
        # 0 at the base of the can, 1 at the lid.
        frac = 1.0 - (y - y0) / float(y1 - y0)
        r = body_r * radius_at(frac)
        left = max(0, int(round(cx - r)))
        right = min(width, int(round(cx + r)))
        mask[y, left:right] = 255

    return Image.fromarray(mask).convert("L").filter(ImageFilter.GaussianBlur(radius=1.2))


def main() -> None:
    for slug, filename, x0, x1, y0, y1 in SOURCES:
        src = Image.open(os.path.join(IMAGES, filename)).convert("RGBA")
        w, h = src.size

        src.putalpha(build_mask(w, h, x0, x1, y0, y1))

        # Trim the dead transparent margin so layouts can size the PNG directly.
        bbox = src.getbbox()
        if bbox:
            src = src.crop(bbox)

        out = os.path.join(IMAGES, f"can-{slug}.png")
        src.save(out, "PNG", optimize=True)
        print(f"CUTOUT {slug} {src.size[0]}x{src.size[1]} -> {os.path.getsize(out) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
