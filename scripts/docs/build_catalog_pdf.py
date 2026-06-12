"""Catalogue of Plates — A4 PDF documenting the five algorithms.

Run:  py -3 scripts/docs/build_catalog_pdf.py
"""

from __future__ import annotations

import sys
from pathlib import Path

from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

from shared.palette import ALGORITHMS, THEMES, hex_to_rgb  # noqa: E402

FONTS = ROOT / "scripts" / "fonts"
MOTIFS = ROOT / "scripts" / "_build" / "motifs"
OUT = ROOT / "public" / "downloads" / "creative-lab-catalog.pdf"

W, H = A4
MARGIN = 56

DESCRIPTIONS = {
    "flow-field": (
        "A grid of angles derived from layered noise becomes a wind map. "
        "Particles are dropped onto it and walk with the wind, leaving ink "
        "behind. Where currents converge, the paper darkens.",
        "Сетка углов, выведенная из слоёв шума, становится картой ветров. "
        "На неё высыпают частицы — они идут по ветру и оставляют за собой "
        "чернила. Там, где течения сходятся, бумага темнеет.",
    ),
    "particle-drift": (
        "Hundreds of particles drift under a soft gravity, nudged by noise "
        "and by each other. Their trails accumulate into banks and dunes — "
        "a sediment of motion.",
        "Сотни частиц дрейфуют под мягкой гравитацией, подталкиваемые шумом "
        "и друг другом. Их следы складываются в наносы и дюны — осадок "
        "движения.",
    ),
    "subdivision": (
        "One rectangle is split, then its children are split again, each cut "
        "placed by the seed. Some cells are inked solid, some hatched, some "
        "left as paper — a typographic city plan.",
        "Один прямоугольник делится, затем делятся его потомки — каждый "
        "разрез ставит зерно. Часть клеток залита краской, часть "
        "заштрихована, часть оставлена бумагой: типографский план города.",
    ),
    "interference": (
        "Concentric waves spread from several sources and are summed at "
        "every point of the sheet. Crests reinforce into ridges of ink; "
        "troughs cancel into blank paper — a moiré of pure arithmetic.",
        "Концентрические волны расходятся от нескольких источников и "
        "складываются в каждой точке листа. Гребни усиливаются в чернильные "
        "хребты, впадины гасятся в чистую бумагу — муар чистой арифметики.",
    ),
    "orbits": (
        "Bodies circle a hidden centre on slightly unstable orbits, each "
        "dragging a pen. Period against period produces rosettes, knots and "
        "near-misses — celestial mechanics as drawing practice.",
        "Тела кружат вокруг скрытого центра по слегка неустойчивым орбитам, "
        "и каждое тянет за собой перо. Период против периода рождает "
        "розетки, узлы и почти-столкновения: небесная механика как практика "
        "рисунка.",
    ),
}

PARAMS = {
    "flow-field": [("Density", "0.6", "0.2–1"), ("Scale", "1.4", "0.5–3"),
                   ("Chaos", "0.35", "0–1"), ("Stroke weight", "1.2", "0.5–3")],
    "particle-drift": [("Count", "420", "100–900"), ("Speed", "1", "0.3–2"),
                       ("Chaos", "0.4", "0–1"), ("Trail length", "280", "100–500")],
    "subdivision": [("Depth", "5", "3–7"), ("Chaos", "0.5", "0–1"),
                    ("Density", "0.6", "0.2–1")],
    "interference": [("Count", "3", "2–6"), ("Frequency", "1.4", "0.5–3"),
                     ("Contrast", "0.55", "0–1")],
    "orbits": [("Count", "3", "2–5"), ("Trail length", "2200", "800–4000"),
               ("Scale", "0.8", "0.4–1.2"), ("Stroke weight", "1", "0.5–2.5")],
}

GALLERY = THEMES["gallery"]


def rgb(hex_color: str) -> tuple[float, float, float]:
    r, g, b = hex_to_rgb(hex_color)
    return (r / 255, g / 255, b / 255)


def register_fonts() -> None:
    pdfmetrics.registerFont(TTFont("Gloock", str(FONTS / "Gloock-Regular.ttf")))
    pdfmetrics.registerFont(TTFont("Lora", str(FONTS / "Lora-Regular.ttf")))
    pdfmetrics.registerFont(TTFont("Lora-Italic", str(FONTS / "Lora-Italic.ttf")))
    pdfmetrics.registerFont(TTFont("Mono", str(FONTS / "JetBrainsMono-Regular.ttf")))
    pdfmetrics.registerFont(TTFont("Mono-Bold", str(FONTS / "JetBrainsMono-Bold.ttf")))


def tracked(c: Canvas, x: float, y: float, text: str, font: str, size: float,
            color: str, tracking: float = 1.6) -> None:
    c.setFont(font, size)
    c.setFillColorRGB(*rgb(color))
    for ch in text:
        c.drawString(x, y, ch)
        x += pdfmetrics.stringWidth(ch, font, size) + tracking


def paper(c: Canvas) -> None:
    c.setFillColorRGB(*rgb(GALLERY["background"]))
    c.rect(0, 0, W, H, stroke=0, fill=1)


def wrapped_text(c: Canvas, x: float, y: float, width: float, text: str,
                 font: str, size: float, leading: float, color: str) -> float:
    c.setFont(font, size)
    c.setFillColorRGB(*rgb(color))
    words = text.split()
    line = ""
    for word in words:
        probe = f"{line} {word}".strip()
        if pdfmetrics.stringWidth(probe, font, size) <= width:
            line = probe
        else:
            c.drawString(x, y, line)
            y -= leading
            line = word
    if line:
        c.drawString(x, y, line)
        y -= leading
    return y


def cover(c: Canvas) -> None:
    paper(c)
    tracked(c, MARGIN, H - 80, "◆ CREATIVE LAB", "Mono-Bold", 10, GALLERY["accent"])
    c.setFont("Gloock", 42)
    c.setFillColorRGB(*rgb(GALLERY["foreground"]))
    c.drawString(MARGIN, H - 180, "Catalogue of Plates")
    c.setFont("Lora-Italic", 13)
    c.setFillColorRGB(*rgb(GALLERY["muted_foreground"]))
    c.drawString(MARGIN, H - 210, "Каталог листов — the five algorithms of the archive")

    image = ImageReader(str(MOTIFS / "plate-flow-field.png"))
    img_w, img_h = 280, 350
    c.drawImage(image, (W - img_w) / 2, (H - img_h) / 2 - 60, img_w, img_h)
    c.setStrokeColorRGB(*rgb(GALLERY["foreground"]))
    c.setLineWidth(1)
    c.rect((W - img_w) / 2, (H - img_h) / 2 - 60, img_w, img_h, stroke=1, fill=0)

    c.setLineWidth(1)
    c.line(MARGIN, 90, W - MARGIN, 90)
    tracked(c, MARGIN, 72, "FIVE PLATES · TWO LANGUAGES · ONE SEED EACH",
            "Mono", 8, GALLERY["muted_foreground"])
    c.showPage()


def plate_page(c: Canvas, number: str, slug: str, title: str, title_ru: str,
               tagline: str, tagline_ru: str) -> None:
    paper(c)
    c.setStrokeColorRGB(*rgb(GALLERY["foreground"]))
    c.setLineWidth(1.4)
    c.line(MARGIN, H - 64, W - MARGIN, H - 64)
    tracked(c, MARGIN, H - 88, f"PLATE {number} · {slug.upper()} · SEED plate-{number}",
            "Mono", 8.5, GALLERY["muted_foreground"])

    c.setFont("Gloock", 30)
    c.setFillColorRGB(*rgb(GALLERY["foreground"]))
    c.drawString(MARGIN, H - 140, title)
    c.setFont("Lora-Italic", 12)
    c.setFillColorRGB(*rgb(GALLERY["accent"]))
    c.drawString(MARGIN, H - 162, title_ru)

    image = ImageReader(str(MOTIFS / f"plate-{slug}.png"))
    img_w, img_h = 190, 237
    img_x, img_y = W - MARGIN - img_w, H - 200 - img_h
    c.drawImage(image, img_x, img_y, img_w, img_h)
    c.setLineWidth(1)
    c.rect(img_x, img_y, img_w, img_h, stroke=1, fill=0)

    text_w = W - MARGIN * 2 - img_w - 28
    en, ru = DESCRIPTIONS[slug]
    y = H - 205
    c.setFont("Lora-Italic", 11)
    c.setFillColorRGB(*rgb(GALLERY["foreground"]))
    y = wrapped_text(c, MARGIN, y, text_w, tagline, "Lora-Italic", 11, 16,
                     GALLERY["foreground"]) - 6
    y = wrapped_text(c, MARGIN, y, text_w, en, "Lora", 10.5, 15.5,
                     GALLERY["foreground"]) - 10
    y = wrapped_text(c, MARGIN, y, text_w, ru, "Lora", 10.5, 15.5,
                     GALLERY["muted_foreground"]) - 18

    tracked(c, MARGIN, y, "PARAMETERS", "Mono-Bold", 8.5, GALLERY["accent"])
    y -= 18
    c.setFont("Mono", 9)
    for label, default, bounds in PARAMS[slug]:
        c.setFillColorRGB(*rgb(GALLERY["foreground"]))
        c.drawString(MARGIN, y, label)
        c.setFillColorRGB(*rgb(GALLERY["muted_foreground"]))
        c.drawRightString(MARGIN + 260, y, f"{default}  /  {bounds}")
        c.setStrokeColorRGB(*rgb(GALLERY["border"]))
        c.setLineWidth(0.6)
        c.line(MARGIN, y - 5, MARGIN + 260, y - 5)
        y -= 20

    c.setLineWidth(1)
    c.setStrokeColorRGB(*rgb(GALLERY["muted_foreground"]))
    c.line(MARGIN, 56, W - MARGIN, 56)
    tracked(c, MARGIN, 40, "CREATIVE LAB — CATALOGUE OF PLATES", "Mono", 7,
            GALLERY["muted_foreground"])
    c.setFont("Mono", 7)
    c.drawRightString(W - MARGIN, 40, number)
    c.showPage()


def colophon(c: Canvas) -> None:
    paper(c)
    tracked(c, MARGIN, H - 88, "COLOPHON", "Mono-Bold", 9, GALLERY["accent"])
    c.setFont("Gloock", 24)
    c.setFillColorRGB(*rgb(GALLERY["foreground"]))
    c.drawString(MARGIN, H - 130, "Inks of the archive")

    y = H - 180
    for name, theme in THEMES.items():
        c.setFont("Mono", 9)
        c.setFillColorRGB(*rgb(GALLERY["foreground"]))
        c.drawString(MARGIN, y, name)
        x = MARGIN + 110
        sw = 26
        for ink in [theme["canvas"], *theme["inks"]]:
            c.setFillColorRGB(*rgb(ink))
            c.rect(x, y - 4, sw, 14, stroke=0, fill=1)
            x += sw
        c.setStrokeColorRGB(*rgb(GALLERY["border"]))
        c.setLineWidth(0.8)
        c.rect(MARGIN + 110, y - 4, sw * 6, 14, stroke=1, fill=0)
        y -= 34

    y -= 24
    y = wrapped_text(
        c, MARGIN, y, W - MARGIN * 2,
        "Every plate is grown from a string seed by a deterministic stream "
        "(xmur3 + mulberry32) and printed by p5.js in the browser. This "
        "catalogue, the posters and the rest of the library are produced by "
        "the lab's Python pipeline. Designed, written, illustrated and "
        "tested with Claude.",
        "Lora", 10.5, 16, GALLERY["foreground"]) - 8
    tracked(c, MARGIN, y, "BUILT WITH CLAUDE · ANTHROPIC.COM/CLAUDE", "Mono", 8,
            GALLERY["muted_foreground"])
    c.showPage()


def main() -> None:
    register_fonts()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    c = Canvas(str(OUT), pagesize=A4)
    c.setTitle("Creative Lab — Catalogue of Plates")
    c.setAuthor("Creative Lab")
    cover(c)
    for number, slug, title, title_ru, tagline, tagline_ru in ALGORITHMS:
        plate_page(c, number, slug, title, title_ru, tagline, tagline_ru)
    colophon(c)
    c.save()
    print(f"catalog: {OUT.name} ({OUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
