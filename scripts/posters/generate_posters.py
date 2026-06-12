"""Generate the lab's printed output: three A2 posters (PNG + PDF + thumb),
six OG cards and five plate motifs for the documents.

Run from anywhere:  py -3 scripts/posters/generate_posters.py
"""

from __future__ import annotations

import random
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

from shared.palette import ALGORITHMS, BRAND, THEMES, hex_to_rgb  # noqa: E402
from shared.renderers import RENDERERS, render_flow, render_orbits, render_subdivision, render_waves  # noqa: E402

FONTS = ROOT / "scripts" / "fonts"
OUT_POSTERS = ROOT / "public" / "posters"
OUT_OG = ROOT / "public" / "og"
OUT_MOTIFS = ROOT / "scripts" / "_build" / "motifs"

# A2 at 150 dpi
W, H = 2480, 3508
MARGIN = 210


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONTS / name), size)


def tracked_text(
    draw: ImageDraw.ImageDraw,
    pos: tuple[float, float],
    text: str,
    fnt: ImageFont.FreeTypeFont,
    fill: str,
    tracking: float = 0.18,
) -> float:
    """Draw letterspaced text; returns the end x coordinate."""
    x, y = pos
    extra = fnt.size * tracking
    for ch in text:
        draw.text((x, y), ch, font=fnt, fill=fill)
        x += draw.textlength(ch, font=fnt) + extra
    return x - extra


def poster_base(bg: str) -> tuple[Image.Image, ImageDraw.ImageDraw]:
    img = Image.new("RGB", (W, H), hex_to_rgb(bg))
    return img, ImageDraw.Draw(img, "RGBA")


def margin_band(
    img: Image.Image,
    title: str,
    data_line: str,
    fg: str,
    accent: str,
    muted: str,
) -> None:
    """The Marginalia apparatus: rules, one didone title, one mono data line."""
    draw = ImageDraw.Draw(img)
    band_top = H - 760
    draw.line([MARGIN, band_top, W - MARGIN, band_top], fill=fg, width=3)
    title_font = font("Gloock-Regular.ttf", 210)
    draw.text((MARGIN - 8, band_top + 90), title, font=title_font, fill=fg)
    mono = font("JetBrainsMono-Regular.ttf", 44)
    tracked_text(draw, (MARGIN, band_top + 400), data_line, mono, muted)
    # the lab's mark
    diamond = font("JetBrainsMono-Bold.ttf", 44)
    draw.text((W - MARGIN - 40, band_top + 400), "◆", font=diamond, fill=accent)
    draw.line([MARGIN, H - 240, W - MARGIN, H - 240], fill=muted, width=2)


def field_frame(draw: ImageDraw.ImageDraw, rect: tuple[int, int, int, int], color: str) -> None:
    draw.rectangle(rect, outline=color, width=3)


def poster_field_notes() -> Image.Image:
    theme = THEMES["gallery"]
    rng = random.Random("field-notes:creative-lab")
    img, draw = poster_base(theme["background"])
    field = (MARGIN, MARGIN, W - MARGIN, H - 900)
    draw.rectangle(field, fill=hex_to_rgb(theme["canvas"]))
    render_flow(img, field, theme["inks"], rng, strokes=5200)
    field_frame(ImageDraw.Draw(img), field, theme["foreground"])
    margin_band(
        img,
        "FIELD NOTES",
        "CREATIVE LAB — PLATE 01 · FLOW FIELD · SEED creative-lab",
        theme["foreground"],
        theme["accent"],
        theme["muted_foreground"],
    )
    return img


def poster_standing_waves() -> Image.Image:
    theme = THEMES["riso"]
    rng = random.Random("standing-waves:riso")
    img, draw = poster_base(theme["background"])
    field = (MARGIN, MARGIN, W - MARGIN, H - 900)
    draw.rectangle(field, fill=hex_to_rgb(theme["canvas"]))
    render_waves(img, field, theme["inks"], rng, sources=2, cell=8, frequency=0.85)
    field_frame(ImageDraw.Draw(img), field, theme["foreground"])
    margin_band(
        img,
        "STANDING WAVES",
        "CREATIVE LAB — PLATE 04 · INTERFERENCE · SEED riso",
        theme["foreground"],
        theme["accent"],
        theme["muted_foreground"],
    )
    return img


def poster_built_with_claude() -> Image.Image:
    rng = random.Random("built-with-claude")
    img = Image.new("RGB", (W, H), hex_to_rgb(BRAND["dark"]))
    draw = ImageDraw.Draw(img, "RGBA")

    # Orbit rings in quiet grays, three accent bodies on their orbits —
    # the lab's fifth plate, re-inked in Anthropic's palette.
    field = (MARGIN, MARGIN, W - MARGIN, H - 900)
    draw.rectangle(field, outline=hex_to_rgb(BRAND["mid_gray"]), width=3)
    render_orbits(
        img,
        (field[0] + 60, field[1] + 60, field[2] - 60, field[3] - 60),
        [BRAND["mid_gray"], BRAND["orange"], BRAND["blue"], BRAND["green"], BRAND["light_gray"]],
        rng,
        rotors=3,
        steps=3600,
    )
    cx = (field[0] + field[2]) / 2
    cy = (field[1] + field[3]) / 2
    for color, radius, angle_deg in (
        (BRAND["orange"], 150, 318),
        (BRAND["blue"], 105, 80),
        (BRAND["green"], 72, 196),
    ):
        import math

        orbit_r = min(field[2] - field[0], field[3] - field[1]) * 0.31
        x = cx + orbit_r * math.cos(math.radians(angle_deg))
        y = cy + orbit_r * math.sin(math.radians(angle_deg))
        draw.ellipse([x - radius, y - radius, x + radius, y + radius], fill=color)

    band_top = H - 760
    draw.line([MARGIN, band_top, W - MARGIN, band_top], fill=BRAND["light"], width=3)
    title_font = font("Outfit-Bold.ttf", 200)
    draw.text((MARGIN - 6, band_top + 90), "Built with Claude", font=title_font,
              fill=BRAND["light"])
    lora = font("Lora-Italic.ttf", 58)
    draw.text(
        (MARGIN, band_top + 360),
        "Every plate in this archive was grown, inked and tested with Claude.",
        font=lora,
        fill=BRAND["light_gray"],
    )
    mono = font("JetBrainsMono-Regular.ttf", 44)
    tracked_text(draw, (MARGIN, band_top + 480),
                 "CREATIVE LAB — COLOPHON · anthropic.com/claude",
                 mono, BRAND["mid_gray"])
    draw.line([MARGIN, H - 240, W - MARGIN, H - 240], fill=BRAND["mid_gray"], width=2)
    return img


def save_poster(img: Image.Image, name: str) -> None:
    OUT_POSTERS.mkdir(parents=True, exist_ok=True)
    png = OUT_POSTERS / f"{name}.png"
    img.save(png, optimize=True)
    img.convert("RGB").save(OUT_POSTERS / f"{name}.pdf", "PDF", resolution=150.0)
    thumb = img.resize((600, 849), Image.LANCZOS)
    thumb.save(OUT_POSTERS / f"{name}-thumb.png", optimize=True)
    print(f"poster: {name} ({png.stat().st_size // 1024} KB)")


OG_PAGES = {
    "home": ("Creative Lab", "flow-field"),
    "gallery": ("Gallery", "subdivision"),
    "playground": ("Playground", "orbits"),
    "posters": ("Posters", "interference"),
    "library": ("Library", "particle-drift"),
    "about": ("Colophon", "orbits"),
}


def og_card(name: str, title: str, motif: str) -> None:
    theme = THEMES["gallery"]
    rng = random.Random(f"og:{name}")
    width, height = 1200, 630
    img = Image.new("RGB", (width, height), hex_to_rgb(theme["background"]))
    draw = ImageDraw.Draw(img)

    # motif column on the right
    field = (width - 430, 50, width - 50, height - 50)
    draw.rectangle(field, fill=hex_to_rgb(theme["canvas"]))
    RENDERERS[motif](img, field, theme["inks"], rng)
    draw.rectangle(field, outline=hex_to_rgb(theme["foreground"]), width=2)

    mono = font("JetBrainsMono-Regular.ttf", 26)
    draw.text((70, 64), "◆", font=mono, fill=theme["accent"])
    tracked_text(draw, (110, 64), "CREATIVE LAB", mono, theme["foreground"])
    title_font = font("Gloock-Regular.ttf", 96)
    draw.text((64, 240), title, font=title_font, fill=theme["foreground"])
    small = font("JetBrainsMono-Regular.ttf", 24)
    tracked_text(draw, (70, 520), "GENERATIVE ART LABORATORY · EN / RU", small,
                 theme["muted_foreground"])

    OUT_OG.mkdir(parents=True, exist_ok=True)
    img.save(OUT_OG / f"{name}.png", optimize=True)
    print(f"og: {name}")


def plate_motifs() -> None:
    """Small plate previews embedded into the PDF catalogue and PPTX deck."""
    theme = THEMES["gallery"]
    OUT_MOTIFS.mkdir(parents=True, exist_ok=True)
    for number, slug, *_ in ALGORITHMS:
        rng = random.Random(f"motif:{slug}")
        img = Image.new("RGB", (800, 1000), hex_to_rgb(theme["canvas"]))
        renderer = RENDERERS[slug]
        if slug == "flow-field":
            renderer(img, (40, 40, 760, 960), theme["inks"], rng, strokes=1400)
        else:
            renderer(img, (40, 40, 760, 960), theme["inks"], rng)
        ImageDraw.Draw(img).rectangle([40, 40, 760, 960],
                                      outline=hex_to_rgb(theme["foreground"]),
                                      width=2)
        img.save(OUT_MOTIFS / f"plate-{slug}.png", optimize=True)
        print(f"motif: {slug}")


def main() -> None:
    save_poster(poster_field_notes(), "field-notes")
    save_poster(poster_standing_waves(), "standing-waves")
    save_poster(poster_built_with_claude(), "built-with-claude")
    for name, (title, motif) in OG_PAGES.items():
        og_card(name, title, motif)
    plate_motifs()
    print("done.")


if __name__ == "__main__":
    main()
