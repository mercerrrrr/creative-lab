import { describe, expect, test } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";

/**
 * The TSX pages reference public/ files that the Python pipeline emits by
 * convention; nothing else connects the two sides. This test fails loudly
 * when a generator output name changes or an asset is missing.
 */
const PUBLIC = path.resolve(__dirname, "../public");

const REFERENCED_ASSETS = [
  // library page
  "downloads/creative-lab-catalog.pdf",
  "downloads/creative-lab-manifesto.docx",
  "downloads/creative-lab-deck.pptx",
  "downloads/creative-lab-palettes.xlsx",
  // posters page (per poster: full PNG, PDF, thumb)
  ...["field-notes", "standing-waves", "built-with-claude"].flatMap((key) => [
    `posters/${key}.png`,
    `posters/${key}.pdf`,
    `posters/${key}-thumb.png`,
  ]),
  // og images referenced by generateMetadata calls
  ...["home", "gallery", "playground", "posters", "library", "about"].map(
    (page) => `og/${page}.png`,
  ),
  // pwa icons referenced by manifest.ts
  "icons/icon-192.png",
  "icons/icon-512.png",
];

describe("pipeline assets referenced by pages exist", () => {
  for (const asset of REFERENCED_ASSETS) {
    test(asset, () => {
      expect(existsSync(path.join(PUBLIC, asset))).toBe(true);
    });
  }
});
