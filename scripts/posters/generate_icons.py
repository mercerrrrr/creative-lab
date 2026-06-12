"""Generate favicon.ico, apple-icon and PWA icons (the lab's diamond mark).

Run:  py -3 scripts/posters/generate_icons.py
"""

from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

from shared.palette import THEMES, hex_to_rgb  # noqa: E402

GALLERY = THEMES["gallery"]


def diamond(size: int, radius_ratio: float = 0.125) -> Image.Image:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    r = int(size * radius_ratio)
    draw.rounded_rectangle([0, 0, size - 1, size - 1], radius=r,
                           fill=hex_to_rgb(GALLERY["background"]))
    c, span = size / 2, size * 0.33
    draw.polygon(
        [(c, c - span), (c + span, c), (c, c + span), (c - span, c)],
        fill=hex_to_rgb(GALLERY["accent"]),
    )
    return img


def main() -> None:
    icons_dir = ROOT / "public" / "icons"
    icons_dir.mkdir(parents=True, exist_ok=True)
    diamond(192).save(icons_dir / "icon-192.png")
    diamond(512).save(icons_dir / "icon-512.png")
    diamond(180).convert("RGB").save(ROOT / "src" / "app" / "apple-icon.png")
    diamond(48).save(
        ROOT / "src" / "app" / "favicon.ico",
        sizes=[(16, 16), (32, 32), (48, 48)],
    )
    print("icons: favicon.ico, apple-icon.png, icon-192/512")


if __name__ == "__main__":
    main()
