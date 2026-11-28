"""
Recovers the REAL BUBBLOE label artwork from the existing product renders.

    python blender/unwrap_label.py              # write textures
    python blender/unwrap_label.py --inspect    # also dump crop/diagnostic images

Why this exists
---------------
blender/make_labels.py draws a label from scratch. That artwork is clean but it
is invented, and it looks nothing like the real pack: the actual BUBBLOE cans
carry a bubbly outlined wordmark, a liquid swirl field, fruit illustrations and
a black flavour band. Rather than approximate that, this script takes it off
the product photographs that already ship in public/images.

What it does
------------
A photograph of a can shows the label wrapped around a cylinder, so the artwork
is compressed towards the silhouette edges. For the visible front 180 degrees:

    x_photo = cx + R * sin(theta)       theta in [-pi/2, +pi/2]

Sampling the inverse of that un-distorts the curvature and returns the art to
flat, which is what a texture needs. Vertical mapping is linear.

Two corrections are applied afterwards:

* Shading. The photo has the studio lighting baked in, brightest near the
  centre and falling off towards the edges. Left alone it would be lit twice
  once the model is re-lit in 3D. The horizontal luminance profile is measured
  and divided out.
* Back half. A photo only shows the front, so the recovered front is repeated
  to fill the rear of the wrap. It is repeated, NOT mirrored: mirroring put a
  back-to-front "BubbLoe" and a reversed flavour band on the back of the can.
  Repeating puts the wordmark twice around, both the right way up, which is how
  real cans are usually printed, and keeps the black band continuous. The two
  joins are cross-faded so the swirl runs through them.

Limits, stated plainly: droplets and specular highlights stay baked into the
texture, and the rear half repeats the front rather than being the real back
artwork. For production, the printer's dieline file replaces all of this.
"""

from __future__ import annotations

import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMAGES = os.path.join(ROOT, "public", "images")
OUT = os.path.join(ROOT, "public", "textures")
DIAG = os.path.join(ROOT, "blender", "previews")

OUT_W, OUT_H = 2048, 1164

# Can bounds measured in each 1024x1024 product render:
#   x0, x1  silhouette edges at mid height
#   y0, y1  top and bottom of the printed label, inside the silver rims
BOUNDS = {
    "pure-vanilla": ("vanilla.png", 332, 692, 168, 846),
    "peach-surge": ("peach.png", 332, 692, 168, 846),
    "minty-motion": ("mint.png", 332, 692, 168, 846),
    "berry-blast": ("berryblast.png", 332, 692, 168, 846),
}


def unwrap_front(img: np.ndarray, x0: int, x1: int, y0: int, y1: int,
                 out_w: int, out_h: int) -> np.ndarray:
    """Invert the cylindrical projection over the visible front 180 degrees."""
    cx = (x0 + x1) / 2.0
    radius = (x1 - x0) / 2.0

    # Sample +/-72 degrees rather than the full +/-90. Near the silhouette the
    # photograph holds almost no horizontal detail, and stretching it left a
    # smeared vertical band down each join. Painting 144 degrees of real
    # artwork across 180 degrees of UV is a mild stretch and looks far better.
    span = np.radians(72.0)
    theta = (np.arange(out_w) / (out_w - 1) - 0.5) * 2.0 * span
    xs = cx + radius * np.sin(theta)
    # Pull in a hair from each silhouette edge: the outermost pixels are the
    # rim, not the label, and they smear badly when stretched.
    # Stay well clear of the silhouette: the last few pixels are rim and
    # background, and stretching them produces a smeared band down each side.
    xs = np.clip(xs, x0 + 7.0, x1 - 7.0)

    ys = np.linspace(y0, y1 - 1, out_h)

    xi = np.clip(np.round(xs).astype(int), 0, img.shape[1] - 1)
    yi = np.clip(np.round(ys).astype(int), 0, img.shape[0] - 1)
    return img[np.ix_(yi, xi)]


def flatten_shading(flat: np.ndarray) -> np.ndarray:
    """
    Divide out the baked barrel lighting.

    The column-wise mean luminance of a cylinder photo is bright in the middle
    and dark at the edges. Smoothing that profile heavily gives the lighting
    without the artwork, and dividing by it leaves the artwork roughly evenly
    lit so the 3D renderer can light it properly.
    """
    lum = flat.astype(np.float64).mean(axis=2).mean(axis=0)

    kernel = max(31, (flat.shape[1] // 12) | 1)
    pad = kernel // 2
    padded = np.pad(lum, pad, mode="edge")
    smooth = np.convolve(padded, np.ones(kernel) / kernel, mode="valid")

    gain = smooth.mean() / np.clip(smooth, 1e-6, None)
    # Keep the correction gentle; a full division over-brightens the rims.
    gain = 1.0 + (gain - 1.0) * 0.35
    gain = np.clip(gain, 0.88, 1.28)

    out = flat.astype(np.float64) * gain[None, :, None]
    return np.clip(out, 0, 255).astype(np.uint8)


def build(slug: str, filename: str, x0: int, x1: int, y0: int, y1: int,
          inspect: bool) -> str:
    src = np.asarray(Image.open(os.path.join(IMAGES, filename)).convert("RGB"))

    # The front occupies half the wrap; the mirrored copy fills the back.
    half_w = OUT_W // 2
    front = unwrap_front(src, x0, x1, y0, y1, half_w, OUT_H)
    front = flatten_shading(front)

    # Repeat, not mirror - see the module docstring.
    full = np.concatenate([front, front], axis=1).astype(np.float64)

    # Cross-fade both joins so the swirl carries through instead of butting up
    # against a hard vertical edge.
    blend = max(24, half_w // 20)
    ramp = np.linspace(0.0, 1.0, blend)[None, :, None]
    for seam in (half_w, full.shape[1]):
        a = (seam - blend) % full.shape[1]
        left = full[:, a:a + blend] if a + blend <= full.shape[1] else full[:, a:]
        right_start = seam % full.shape[1]
        right = full[:, right_start:right_start + blend]
        if left.shape[1] == blend and right.shape[1] == blend:
            merged = left * (1 - ramp) + right * ramp
            full[:, a:a + blend] = merged

    full = np.clip(full, 0, 255).astype(np.uint8)

    # No roll. The front copy already occupies u 0..0.5 with the wordmark at
    # its centre, u = 0.25, and u = 0.25 is exactly where the model's front
    # face lands (u = atan2(y, x) / tau + 0.5, front at -Y). Rolling moved the
    # wordmark round to the side of the can.

    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, f"label-{slug}.png")
    Image.fromarray(full).save(path, "PNG", optimize=True)

    if inspect:
        os.makedirs(DIAG, exist_ok=True)
        Image.fromarray(src[y0:y1, x0:x1]).save(
            os.path.join(DIAG, f"crop-{slug}.png"), "PNG")

    return path


def main() -> None:
    inspect = "--inspect" in sys.argv
    for slug, (filename, x0, x1, y0, y1) in BOUNDS.items():
        p = build(slug, filename, x0, x1, y0, y1, inspect)
        print(f"UNWRAP {slug} -> {os.path.getsize(p) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
