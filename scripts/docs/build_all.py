"""Build every document of the library.

Run:  py -3 scripts/docs/build_all.py
(Requires the plate motifs: py -3 scripts/posters/generate_posters.py)
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

import docs.build_catalog_pdf as catalog  # noqa: E402
import docs.build_deck_pptx as deck  # noqa: E402
import docs.build_manifesto_docx as manifesto  # noqa: E402
import docs.build_palettes_xlsx as palettes  # noqa: E402


def main() -> None:
    motifs = ROOT / "scripts" / "_build" / "motifs"
    if not motifs.exists():
        sys.exit("Run scripts/posters/generate_posters.py first (plate motifs missing).")
    catalog.main()
    manifesto.main()
    deck.main()
    palettes.main()
    print("library complete.")


if __name__ == "__main__":
    main()
