import type p5 from "p5";
import { unitFactor, type ArtAlgorithm, type SketchEnv } from "@/art/types";

interface Source {
  x: number;
  y: number;
  phase: number;
}

/**
 * Waves arguing on one sheet: the field of several radial waves is summed at
 * every cell and quantized into bands of ink. The plate prints row by row,
 * top to bottom, like a slow scanner.
 */
export const interference: ArtAlgorithm = {
  slug: "interference",
  params: [
    { key: "count", labelKey: "count", min: 2, max: 6, step: 1, default: 3 },
    { key: "frequency", labelKey: "frequency", min: 0.5, max: 3, step: 0.1, default: 1.4 },
    { key: "contrast", labelKey: "contrast", min: 0, max: 1, step: 0.05, default: 0.55 },
  ],
  sketch(p: p5, env: SketchEnv) {
    const { prng, palette, params } = env;
    const unit = unitFactor(env.width, env.height);
    const cell = Math.max(2, Math.round(3 * unit));
    const margin = Math.round(40 * unit);
    const bands = 6;
    // ink coverage inside each band: higher contrast → bolder ridges
    const fill = 0.38 + params.contrast * 0.34;

    let sources: Source[] = [];
    let row = 0;
    let rows = 0;
    let k = 0;

    const drawRow = (r: number) => {
      const y = margin + r * cell;
      for (let x = margin; x < p.width - margin; x += cell) {
        let v = 0;
        for (const s of sources) {
          const d = Math.hypot(x - s.x, y - s.y);
          v += Math.sin(d * k + s.phase);
        }
        const b = (v / sources.length) * 0.5 + 0.5; // → [0,1]
        const band = b * bands;
        if (band % 1 < fill) {
          const ink = palette.inks[Math.floor(band) % palette.inks.length];
          p.fill(ink);
          p.rect(x, y, cell, cell);
        }
      }
    };

    p.setup = () => {
      p.createCanvas(env.width, env.height);
      p.pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
      p.background(palette.bg);
      p.noStroke();

      k = (params.frequency * 0.05) / Math.max(unit, 0.2);
      sources = Array.from({ length: Math.round(params.count) }, () => ({
        x: prng.range(env.width * 0.2, env.width * 0.8),
        y: prng.range(env.height * 0.2, env.height * 0.8),
        phase: prng.range(0, Math.PI * 2),
      }));
      rows = Math.floor((env.height - margin * 2) / cell);

      if (!env.animate) {
        for (; row < rows; row++) drawRow(row);
        env.onDone?.();
        p.noLoop();
      }
    };

    p.draw = () => {
      if (row >= rows) return;
      // ~4 s scan at 60 fps
      const budget = Math.max(1, Math.ceil(rows / 240));
      for (let i = 0; i < budget && row < rows; i++, row++) drawRow(row);
      if (row >= rows) {
        env.onDone?.();
        p.noLoop();
      }
    };
  },
};
