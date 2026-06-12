"""The Lab Manifesto — DOCX, typeset from docs/algorithmic-philosophy.md.

Run:  py -3 scripts/docs/build_manifesto_docx.py
"""

from __future__ import annotations

import sys
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Pt, RGBColor

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

from shared.palette import BRAND  # noqa: E402

SOURCE = ROOT / "docs" / "algorithmic-philosophy.md"
OUT = ROOT / "public" / "downloads" / "creative-lab-manifesto.docx"

DARK = RGBColor.from_string(BRAND["dark"].lstrip("#"))
MID = RGBColor.from_string(BRAND["mid_gray"].lstrip("#"))
ORANGE = RGBColor.from_string(BRAND["orange"].lstrip("#"))

FOREWORD_RU = (
    "Перед вами манифест «Законченного оттиска» — рабочая философия Creative "
    "Lab. Каждый алгоритм архива — это тираж: лист начинается чистым, "
    "набирает краску штрих за штрихом по детерминированному закону и "
    "решительно останавливается. Одно и то же зерно печатает один и тот же "
    "лист на любой машине и в любом году."
)


def set_fonts(run, name: str) -> None:
    run.font.name = name
    # east-asian/complex-script font names must be set explicitly
    rPr = run._element.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = rPr.makeelement(qn("w:rFonts"), {})
        rPr.append(rFonts)
    for attr in ("w:ascii", "w:hAnsi", "w:cs"):
        rFonts.set(qn(attr), name)


def heading(doc: Document, text: str, size: int, color: RGBColor,
            space_before: int = 18) -> None:
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(space_before)
    p.paragraph_format.space_after = Pt(6)
    run = p.add_run(text)
    set_fonts(run, "Poppins")
    run.font.size = Pt(size)
    run.font.bold = True
    run.font.color.rgb = color


def body(doc: Document, text: str, italic: bool = False,
         color: RGBColor = DARK, size: float = 11.5) -> None:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(10)
    p.paragraph_format.line_spacing = 1.35
    run = p.add_run(text)
    set_fonts(run, "Lora")
    run.font.size = Pt(size)
    run.font.italic = italic
    run.font.color.rgb = color


def mono_label(doc: Document, text: str) -> None:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(2)
    run = p.add_run(text)
    set_fonts(run, "JetBrains Mono")
    run.font.size = Pt(8.5)
    run.font.color.rgb = ORANGE


def parse_markdown(path: Path) -> tuple[str, str, list[str]]:
    """Return (title, subtitle, paragraphs) from the philosophy file."""
    lines = path.read_text(encoding="utf-8").splitlines()
    title = next(l[2:] for l in lines if l.startswith("# "))
    subtitle = next(
        (l.strip("*") for l in lines if l.startswith("*")), ""
    )
    paragraphs: list[str] = []
    buffer: list[str] = []
    for line in lines:
        if line.startswith(("#", "*")):
            continue
        if line.strip():
            buffer.append(line.strip())
        elif buffer:
            paragraphs.append(" ".join(buffer))
            buffer = []
    if buffer:
        paragraphs.append(" ".join(buffer))
    return title, subtitle, paragraphs


def main() -> None:
    title, subtitle, paragraphs = parse_markdown(SOURCE)

    doc = Document()
    for section in doc.sections:
        section.left_margin = Pt(72)
        section.right_margin = Pt(72)

    mono_label(doc, "◆ CREATIVE LAB — MANIFESTO")
    heading(doc, title, 30, DARK, space_before=4)
    sub = doc.add_paragraph()
    run = sub.add_run(subtitle)
    set_fonts(run, "Lora")
    run.font.size = Pt(12)
    run.font.italic = True
    run.font.color.rgb = MID

    heading(doc, "Предисловие", 14, ORANGE)
    body(doc, FOREWORD_RU)

    heading(doc, "The Manifesto", 14, ORANGE)
    for paragraph in paragraphs:
        body(doc, paragraph)

    footer = doc.add_paragraph()
    footer.alignment = WD_ALIGN_PARAGRAPH.LEFT
    footer.paragraph_format.space_before = Pt(24)
    run = footer.add_run("Built with Claude · anthropic.com/claude")
    set_fonts(run, "JetBrains Mono")
    run.font.size = Pt(8.5)
    run.font.color.rgb = MID

    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(OUT))
    print(f"manifesto: {OUT.name} ({OUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
