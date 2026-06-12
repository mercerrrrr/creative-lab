"""Ink & Palette Data — XLSX workbook, one sheet per theme.

Run:  py -3 scripts/docs/build_palettes_xlsx.py
"""

from __future__ import annotations

import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

from shared.palette import THEMES, hex_to_rgb  # noqa: E402

OUT = ROOT / "public" / "downloads" / "creative-lab-palettes.xlsx"

TOKEN_ROWS = [
    ("background", "Page background"),
    ("foreground", "Body text"),
    ("muted", "Muted surfaces"),
    ("muted_foreground", "Secondary text"),
    ("accent", "Accent / ring"),
    ("border", "Hairlines and inputs"),
    ("canvas", "Plate background"),
]


def luminance(hex_color: str) -> float:
    r, g, b = hex_to_rgb(hex_color)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast_font(hex_color: str) -> Font:
    light = luminance(hex_color) < 128
    return Font(name="Consolas", size=10, color="FFFFFF" if light else "1C1A16")


def fill_of(hex_color: str) -> PatternFill:
    code = hex_color.lstrip("#").upper()
    return PatternFill(start_color=code, end_color=code, fill_type="solid")


def main() -> None:
    wb = Workbook()
    thin = Side(style="thin", color="DDD6C8")
    border = Border(left=thin, right=thin, top=thin, bottom=thin)

    overview = wb.active
    overview.title = "Overview"
    overview["B2"] = "Creative Lab — Ink & Palette Data"
    overview["B2"].font = Font(name="Georgia", size=16, bold=True, color="1C1A16")
    overview["B3"] = "One sheet per theme; tokens mirror src/app/globals.css"
    overview["B3"].font = Font(name="Georgia", size=10, italic=True, color="686052")
    row = 5
    for name, theme in THEMES.items():
        cell = overview.cell(row=row, column=2, value=name)
        cell.font = Font(name="Consolas", size=11, bold=True, color="1C1A16")
        for i, ink in enumerate([theme["canvas"], *theme["inks"]]):
            c = overview.cell(row=row, column=3 + i, value=ink)
            c.fill = fill_of(ink)
            c.font = contrast_font(ink)
            c.border = border
            c.alignment = Alignment(horizontal="center")
        row += 2
    for col, width in (("B", 16), ("C", 12), ("D", 12), ("E", 12), ("F", 12),
                       ("G", 12), ("H", 12)):
        overview.column_dimensions[col].width = width

    for name, theme in THEMES.items():
        ws = wb.create_sheet(title=name)
        ws["B2"] = f"Theme: {name}"
        ws["B2"].font = Font(name="Georgia", size=14, bold=True, color="1C1A16")

        ws["B4"] = "Token"
        ws["C4"] = "Hex"
        ws["D4"] = "Swatch"
        ws["E4"] = "Role"
        for col in ("B", "C", "D", "E"):
            ws[f"{col}4"].font = Font(name="Consolas", size=10, bold=True,
                                      color="FFFFFF")
            ws[f"{col}4"].fill = fill_of(theme["accent"])
            ws[f"{col}4"].border = border

        row = 5
        for token, role in TOKEN_ROWS:
            value = theme[token]
            ws.cell(row=row, column=2, value=f"--{token.replace('_', '-')}")
            ws.cell(row=row, column=3, value=value)
            swatch = ws.cell(row=row, column=4, value="")
            swatch.fill = fill_of(value)
            ws.cell(row=row, column=5, value=role)
            for col in (2, 3, 4, 5):
                cell = ws.cell(row=row, column=col)
                cell.border = border
                if col in (2, 3):
                    cell.font = Font(name="Consolas", size=10, color="1C1A16")
                if col == 5:
                    cell.font = Font(name="Georgia", size=10, color="686052")
            row += 1

        row += 1
        ws.cell(row=row, column=2, value="Inks (--art-1 … --art-5)").font = Font(
            name="Consolas", size=10, bold=True, color="1C1A16")
        row += 1
        for i, ink in enumerate(theme["inks"], start=1):
            ws.cell(row=row, column=2, value=f"--art-{i}")
            ws.cell(row=row, column=3, value=ink)
            swatch = ws.cell(row=row, column=4, value=ink)
            swatch.fill = fill_of(ink)
            swatch.font = contrast_font(ink)
            swatch.alignment = Alignment(horizontal="center")
            for col in (2, 3, 4):
                cell = ws.cell(row=row, column=col)
                cell.border = border
                if col in (2, 3):
                    cell.font = Font(name="Consolas", size=10, color="1C1A16")
            row += 1

        ws.column_dimensions["A"].width = 3
        ws.column_dimensions["B"].width = 22
        ws.column_dimensions["C"].width = 12
        ws.column_dimensions["D"].width = 14
        ws.column_dimensions["E"].width = 26

    OUT.parent.mkdir(parents=True, exist_ok=True)
    wb.save(str(OUT))
    print(f"palettes: {OUT.name} ({OUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
