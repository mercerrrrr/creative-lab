# ◆ Creative Lab

A bilingual (EN/RU) laboratory of algorithmic art — five seeded p5.js
algorithms presented as a working archive: a gallery of "plates", an
interactive playground, printable posters and a library of generated
documents (PDF / DOCX / PPTX / XLSX).

Every plate is a **finite print**: it draws itself progressively and stops.
The same seed always reproduces the same picture, and the artwork re-inks
itself when you switch one of the five site themes (gallery, darkroom,
blueprint, riso, ultraviolet).

## Run

```bash
npm install
npm run dev        # http://localhost:3000
```

## Verify

```bash
npm run verify     # lint + typecheck + unit tests + production build
```

## Regenerate assets (optional)

Posters, OG cards and the document library are produced by a Python pipeline
and committed into `public/`:

```bash
py -3 -m pip install -r scripts/requirements.txt
npm run assets
```

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui (Base UI)
· p5.js · next-themes · Vitest · Pillow / ReportLab / python-docx /
python-pptx / openpyxl.

Built with Claude.
