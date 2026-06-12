# Creative Lab

Bilingual (en/ru) generative-art laboratory. Next.js 16 App Router + TypeScript
+ Tailwind v4 + shadcn/ui (Base UI primitives) + p5.js. Local-only project, no
deploy target.

## Commands

- `npm run dev` — dev server (Turbopack), http://localhost:3000
- `npm run verify` — lint + typecheck + vitest + build (run before claiming done)
- `npm run test` — vitest suites in tests/ (prng, i18n parity, registry, theme tokens)
- `npm run assets` — regenerate posters/OG/documents (needs `py -3 -m pip install -r scripts/requirements.txt`); outputs are committed in public/

## Architecture notes

- Routes live under `src/app/[locale]/…` (locales: en, ru; both prefixed,
  `/` redirects to `/en` via next.config.ts). There is NO root layout —
  `[locale]/layout.tsx` is the root layout and owns `<html lang>`.
- Dictionaries: `src/i18n/dictionaries/en.ts` is the source of truth; `ru.ts`
  must satisfy its shape (compile-time + tests/i18n.test.ts parity).
- Themes: 5 ink sets as `[data-theme]` token blocks in `src/app/globals.css`,
  switched by next-themes. Hex values are mirrored in
  `scripts/shared/palette.py` — change both together (tests/themes.test.ts
  guards the CSS side).
- Art engine: `src/lib/prng.ts` (seeded, deterministic), algorithms in
  `src/art/algorithms/*` implement "finite prints" — they draw progressively
  and STOP (`onDone`, `data-art-state="done"`). Same seed ⇒ same final plate.
  `src/components/art/CanvasHost.tsx` is the only React↔p5 bridge.
- Design language ("Marginalia"): Prata display serif, Golos Text body,
  JetBrains Mono `.lab-label` specimen labels, hairline borders, one accent
  per theme. See docs/design-philosophy.md and docs/algorithmic-philosophy.md.

## Windows specifics

- Python via `py -3` (3.13). Scripts use pathlib relative to `__file__`.
- npm flakiness on big tarballs: retry with `--maxsockets=2`.
