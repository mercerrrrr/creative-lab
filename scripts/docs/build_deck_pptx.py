"""Lab Overview Deck — 16:9 PPTX presenting the lab.

Run:  py -3 scripts/docs/build_deck_pptx.py
"""

from __future__ import annotations

import sys
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.util import Emu, Inches, Pt

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

from shared.palette import ALGORITHMS, BRAND, THEMES, hex_to_rgb  # noqa: E402

MOTIFS = ROOT / "scripts" / "_build" / "motifs"
OUT = ROOT / "public" / "downloads" / "creative-lab-deck.pptx"

GALLERY = THEMES["gallery"]

SLIDE_W = Inches(13.333)
SLIDE_H = Inches(7.5)


def color(hex_color: str) -> RGBColor:
    return RGBColor(*hex_to_rgb(hex_color))


def blank_slide(prs: Presentation, bg: str):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    slide.background.fill.solid()
    slide.background.fill.fore_color.rgb = color(bg)
    return slide


def textbox(slide, x, y, w, h, text, font: str, size: int, fg: str,
            bold: bool = False, italic: bool = False, align=PP_ALIGN.LEFT,
            tracking: bool = False):
    box = slide.shapes.add_textbox(x, y, w, h)
    frame = box.text_frame
    frame.word_wrap = True
    p = frame.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = " ".join(text) if tracking else text
    run.font.name = font
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color(fg)
    return box


def rule(slide, x, y, w, fg: str, height: int = 28575):
    shape = slide.shapes.add_shape(1, x, y, w, Emu(height))  # 1 = rectangle
    shape.fill.solid()
    shape.fill.fore_color.rgb = color(fg)
    shape.line.fill.background()
    return shape


def title_slide(prs: Presentation) -> None:
    slide = blank_slide(prs, GALLERY["background"])
    textbox(slide, Inches(0.8), Inches(0.7), Inches(6), Inches(0.4),
            "◆ CREATIVE LAB", "JetBrains Mono", 14, GALLERY["accent"],
            bold=True, tracking=True)
    textbox(slide, Inches(0.75), Inches(2.4), Inches(11.8), Inches(1.6),
            "Algorithms, pressed onto paper.", "Georgia", 54,
            GALLERY["foreground"], bold=True)
    textbox(slide, Inches(0.8), Inches(4.1), Inches(10), Inches(0.6),
            "Алгоритмы, оттиснутые на бумаге.", "Georgia", 22,
            GALLERY["muted_foreground"], italic=True)
    rule(slide, Inches(0.8), Inches(6.4), Inches(11.7), GALLERY["foreground"])
    textbox(slide, Inches(0.8), Inches(6.6), Inches(11), Inches(0.4),
            "A BILINGUAL GENERATIVE-ART LABORATORY · EN / RU", "JetBrains Mono",
            11, GALLERY["muted_foreground"])


def lab_slide(prs: Presentation) -> None:
    slide = blank_slide(prs, GALLERY["background"])
    textbox(slide, Inches(0.8), Inches(0.6), Inches(8), Inches(0.4),
            "THE LAB", "JetBrains Mono", 12, GALLERY["accent"], bold=True,
            tracking=True)
    textbox(slide, Inches(0.75), Inches(1.1), Inches(11.8), Inches(1),
            "A working archive of finished prints", "Georgia", 34,
            GALLERY["foreground"], bold=True)
    points = [
        ("Five plates", "Flow Field · Particle Drift · Subdivision · Interference · Orbits"),
        ("Seeded determinism", "the same seed reproduces the same picture on any machine"),
        ("Five ink sets", "the artwork re-inks itself when the theme changes"),
        ("Finite prints", "every animation is the press run; every run ends"),
        ("Two languages", "the whole archive speaks English and Russian"),
    ]
    y = 2.3
    for title, detail in points:
        textbox(slide, Inches(0.8), Inches(y), Inches(3.4), Inches(0.5),
                title, "Georgia", 18, GALLERY["foreground"], bold=True)
        textbox(slide, Inches(4.4), Inches(y + 0.04), Inches(8.1), Inches(0.5),
                detail, "Georgia", 14, GALLERY["muted_foreground"])
        rule(slide, Inches(0.8), Inches(y + 0.62), Inches(11.7),
             GALLERY["border"], height=9525)
        y += 0.95


def plate_slide(prs: Presentation, number: str, slug: str, title: str,
                title_ru: str, tagline: str, tagline_ru: str) -> None:
    slide = blank_slide(prs, GALLERY["background"])
    textbox(slide, Inches(0.8), Inches(0.6), Inches(8), Inches(0.4),
            f"PLATE {number} · {slug.upper()}", "JetBrains Mono", 12,
            GALLERY["accent"], bold=True, tracking=True)
    textbox(slide, Inches(0.75), Inches(1.5), Inches(7), Inches(1),
            title, "Georgia", 44, GALLERY["foreground"], bold=True)
    textbox(slide, Inches(0.8), Inches(2.6), Inches(7), Inches(0.6),
            title_ru, "Georgia", 20, GALLERY["accent"], italic=True)
    textbox(slide, Inches(0.8), Inches(3.7), Inches(6.6), Inches(0.8),
            tagline, "Georgia", 18, GALLERY["foreground"], italic=True)
    textbox(slide, Inches(0.8), Inches(4.5), Inches(6.6), Inches(0.8),
            tagline_ru, "Georgia", 15, GALLERY["muted_foreground"], italic=True)
    textbox(slide, Inches(0.8), Inches(6.7), Inches(7), Inches(0.4),
            f"SEED plate-{number}", "JetBrains Mono", 11,
            GALLERY["muted_foreground"])
    pic = slide.shapes.add_picture(str(MOTIFS / f"plate-{slug}.png"),
                                   Inches(8.4), Inches(0.9), Inches(4.1),
                                   Inches(5.7))
    pic.line.color.rgb = color(GALLERY["foreground"])
    pic.line.width = Pt(1)


def themes_slide(prs: Presentation) -> None:
    slide = blank_slide(prs, GALLERY["background"])
    textbox(slide, Inches(0.8), Inches(0.6), Inches(8), Inches(0.4),
            "INKS", "JetBrains Mono", 12, GALLERY["accent"], bold=True,
            tracking=True)
    textbox(slide, Inches(0.75), Inches(1.1), Inches(11.8), Inches(1),
            "One archive, five inks", "Georgia", 34, GALLERY["foreground"],
            bold=True)
    y = 2.4
    for name, theme in THEMES.items():
        textbox(slide, Inches(0.8), Inches(y), Inches(2.2), Inches(0.4),
                name, "JetBrains Mono", 14, GALLERY["foreground"])
        x = 3.2
        for ink in [theme["canvas"], *theme["inks"]]:
            shape = slide.shapes.add_shape(1, Inches(x), Inches(y - 0.05),
                                           Inches(1.5), Inches(0.55))
            shape.fill.solid()
            shape.fill.fore_color.rgb = color(ink)
            shape.line.color.rgb = color(GALLERY["border"])
            shape.line.width = Pt(0.75)
            x += 1.5
        y += 0.92


def closing_slide(prs: Presentation) -> None:
    slide = blank_slide(prs, BRAND["dark"])
    textbox(slide, Inches(0.8), Inches(0.7), Inches(6), Inches(0.4),
            "ANTHROPIC", "JetBrains Mono", 12, BRAND["mid_gray"], bold=True,
            tracking=True)
    textbox(slide, Inches(0.75), Inches(2.6), Inches(11.8), Inches(1.4),
            "Built with Claude", "Poppins", 54, BRAND["light"], bold=True)
    textbox(slide, Inches(0.8), Inches(4.1), Inches(10.5), Inches(0.9),
            "Every plate in this archive was grown, inked, documented and "
            "tested with Claude.", "Lora", 18, BRAND["light_gray"], italic=True)
    x = 0.85
    for accent in (BRAND["orange"], BRAND["blue"], BRAND["green"]):
        shape = slide.shapes.add_shape(9, Inches(x), Inches(5.4),  # 9 = oval
                                       Inches(0.5), Inches(0.5))
        shape.fill.solid()
        shape.fill.fore_color.rgb = color(accent)
        shape.line.fill.background()
        x += 0.7
    textbox(slide, Inches(0.8), Inches(6.6), Inches(8), Inches(0.4),
            "anthropic.com/claude", "JetBrains Mono", 12, BRAND["mid_gray"])


def main() -> None:
    prs = Presentation()
    prs.slide_width = SLIDE_W
    prs.slide_height = SLIDE_H

    title_slide(prs)
    lab_slide(prs)
    for number, slug, title, title_ru, tagline, tagline_ru in ALGORITHMS:
        plate_slide(prs, number, slug, title, title_ru, tagline, tagline_ru)
    themes_slide(prs)
    closing_slide(prs)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    prs.save(str(OUT))
    print(f"deck: {OUT.name} ({OUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
