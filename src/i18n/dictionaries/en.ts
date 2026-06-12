export const en = {
  site: {
    name: "Creative Lab",
    tagline: "A laboratory of algorithmic art and design",
  },
  nav: {
    home: "Home",
    gallery: "Gallery",
    playground: "Playground",
    posters: "Posters",
    library: "Library",
    about: "Colophon",
  },
  common: {
    skipToContent: "Skip to content",
    theme: "Theme",
    language: "Language",
    download: "Download",
    seed: "Seed",
    regenerate: "Regenerate",
    exportPng: "Export PNG",
    loadingCanvas: "Preparing the canvas",
    canvasAlt: "Generative artwork {title}, seed {seed}",
    menu: "Menu",
    closeMenu: "Close menu",
  },
  meta: {
    home: {
      title: "Creative Lab — a laboratory of algorithmic art",
      description:
        "An interactive laboratory of generative art: seeded algorithms, live plates, printable posters and a working archive of methods.",
    },
    gallery: {
      title: "Gallery of plates",
      description:
        "Five generative algorithms rendered as living plates: flow fields, particle drift, subdivision, interference and orbits.",
    },
    playground: {
      title: "Playground — tune the algorithms",
      description:
        "Pick an algorithm, move the sliders, and watch the plate redraw itself. Every state has a seed and a shareable address.",
    },
    posters: {
      title: "Posters — printed output of the lab",
      description:
        "Posters composed from the lab's algorithms, available as PNG for screens and PDF for print.",
    },
    library: {
      title: "Library — documents of the lab",
      description:
        "The lab's paperwork: a PDF catalogue of plates, a manifesto in DOCX, an overview deck in PPTX and palette data in XLSX.",
    },
    about: {
      title: "Colophon — how the lab is made",
      description:
        "Typography, themes, tools and methods behind Creative Lab, including how it was built with Claude.",
    },
  },
  home: {
    overline: "Specimen Archive — est. 2026",
    titleA: "Algorithms,",
    titleB: "pressed onto paper.",
    lead: "Creative Lab is a working archive of generative art. Every plate is grown from a seed, drawn live in your browser, and re-inked by the theme you choose.",
    ctaGallery: "Browse the plates",
    ctaPlayground: "Open the playground",
    featuredTitle: "Featured plates",
    featuredLead: "Three specimens currently pinned to the lab wall.",
    sectionThemes: "One archive, five inks",
    sectionThemesLead:
      "Switch the theme and the entire archive — interface, plates, posters — re-inks itself with a different palette of printing inks.",
    statPlates: "plates in the archive",
    statThemes: "ink sets",
    statSeeds: "possible seeds",
  },
  gallery: {
    title: "Gallery of plates",
    lead: "Five algorithms, each a method of drawing. Open a plate to study it, reseed it, or print it.",
    openPlate: "Open plate",
    plate: "Plate",
  },
  artwork: {
    back: "All plates",
    method: "Method",
    parameters: "Parameters",
    seedLabel: "Seed",
    seedPlaceholder: "Enter any phrase…",
    seedHint: "The same seed always reproduces the same picture.",
    regenerate: "New seed",
    exportPng: "Export PNG",
    openInPlayground: "Tune in playground",
    share: "Share this exact state",
    shareCopied: "Link copied",
  },
  playground: {
    title: "Playground",
    lead: "Choose an algorithm and pull its levers. The plate redraws as you move; the address bar always holds the recipe.",
    algorithm: "Algorithm",
    controls: "Controls",
    copySettings: "Copy settings",
    copied: "Copied",
    reset: "Reset to defaults",
    settingsLabel: "Current settings as JSON",
  },
  params: {
    density: "Density",
    scale: "Scale",
    speed: "Speed",
    count: "Count",
    depth: "Depth",
    chaos: "Chaos",
    thickness: "Stroke weight",
    trail: "Trail length",
    frequency: "Frequency",
    contrast: "Contrast",
  },
  algorithms: {
    "flow-field": {
      title: "Flow Field",
      tagline: "Ten thousand strokes following an invisible wind.",
      description:
        "A grid of angles derived from layered noise becomes a wind map. Particles are dropped onto it and walk with the wind, leaving ink behind. Where currents converge, the paper darkens.",
    },
    "particle-drift": {
      title: "Particle Drift",
      tagline: "Slow snowfall of luminous grains.",
      description:
        "Hundreds of particles drift under a soft gravity, nudged by noise and by each other. Their trails accumulate into banks and dunes — a sediment of motion.",
    },
    subdivision: {
      title: "Subdivision",
      tagline: "A page that keeps cutting itself in half.",
      description:
        "One rectangle is split, then its children are split again, each cut placed by the seed. Some cells are inked solid, some hatched, some left as paper — a typographic city plan.",
    },
    interference: {
      title: "Interference",
      tagline: "Two waves arguing on one sheet.",
      description:
        "Concentric waves spread from several sources and are summed at every point of the sheet. Crests reinforce into ridges of ink; troughs cancel into blank paper — a moiré of pure arithmetic.",
    },
    orbits: {
      title: "Orbits",
      tagline: "Satellites sketching their own trajectories.",
      description:
        "Bodies circle a hidden centre on slightly unstable orbits, each dragging a pen. Period against period produces rosettes, knots and near-misses — celestial mechanics as drawing practice.",
    },
  },
  posters: {
    title: "Posters",
    lead: "The lab's printed output: compositions fixed at high resolution, ready for a wall. PNG for screens, PDF for the printer.",
    downloadPng: "PNG",
    downloadPdf: "PDF",
    sizeNote: "A2 · 300 dpi",
    items: {
      "field-notes": {
        title: "Field Notes",
        description: "A flow field pressed mid-motion, with the lab's marginalia.",
      },
      "standing-waves": {
        title: "Standing Waves",
        description: "Interference ridges caught between two ink sources.",
      },
      "built-with-claude": {
        title: "Built with Claude",
        description: "The lab's colophon poster, set in Anthropic's brand.",
      },
    },
  },
  library: {
    title: "Library",
    lead: "The paperwork of the lab — generated by the same pipeline that makes the art, one document per format.",
    format: "Format",
    items: {
      catalog: {
        title: "Catalogue of Plates",
        description:
          "The five algorithms documented plate by plate: method, parameters and printed specimens.",
      },
      manifesto: {
        title: "The Lab Manifesto",
        description:
          "Why seeds beat chance, why constraints beat options — the lab's working beliefs, typeset.",
      },
      deck: {
        title: "Lab Overview Deck",
        description:
          "A short presentation of the lab: plates, themes, pipeline and tooling.",
      },
      palettes: {
        title: "Ink & Palette Data",
        description:
          "Every theme's tokens and ink values as a workbook, one sheet per theme.",
      },
    },
  },
  about: {
    title: "Colophon",
    lead: "How this lab is set, inked and assembled.",
    typographyTitle: "Typography",
    typographyText:
      "Headlines are set in Prata, a high-contrast didone with native Cyrillic. Text runs in Golos Text; specimen labels and figures in JetBrains Mono.",
    themesTitle: "Inks",
    themesText:
      "Five ink sets — Gallery, Darkroom, Blueprint, Riso and Ultraviolet — are defined as design tokens. The artwork reads the active tokens at draw time, so changing the theme re-inks every plate.",
    engineTitle: "Engine",
    engineText:
      "Plates are drawn with p5.js from a seeded pseudo-random stream (xmur3 + mulberry32). The same seed always reproduces the same picture, on any machine.",
    stackTitle: "Stack",
    stackText:
      "Next.js App Router, TypeScript, Tailwind CSS and shadcn/ui; documents and posters are produced by a Python pipeline (Pillow, ReportLab, python-docx, python-pptx, openpyxl).",
    claudeTitle: "Built with Claude",
    claudeText:
      "This laboratory was designed, written, illustrated, documented and tested end-to-end with Claude — every algorithm, theme, document and test in the archive.",
    claudeLink: "About Claude",
  },
  footer: {
    tagline: "Grown from seeds, inked by themes.",
    source: "A bilingual generative-art laboratory.",
  },
  notFound: {
    title: "Plate not found",
    text: "This drawer of the archive is empty. The plate may have been re-filed.",
    backHome: "Back to the lab",
  },
} as const;

/** Same shape as `en`, but with values widened from literals to `string`. */
type DeepStringify<T> = {
  [K in keyof T]: T[K] extends string ? string : DeepStringify<T[K]>;
};

export type Dictionary = DeepStringify<typeof en>;

