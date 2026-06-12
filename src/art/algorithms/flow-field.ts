import type p5 from "p5";
import {
  areaFactor,
  unitFactor,
  type ArtAlgorithm,
  type SketchEnv,
} from "@/art/types";

interface Stroke {
  x: number;
  y: number;
  ink: string;
  alpha: number;
  weight: number;
  steps: number;
}

/**
 * Wind made visible: strokes walk a noise-driven vector field and leave ink.
 * The whole print is pre-planned in setup from the seed, then pressed either
 * progressively (animate) or in a single frame.
 */
export const flowField: ArtAlgorithm = {
  slug: "flow-field",
  params: [
    { key: "density", labelKey: "density", min: 0.2, max: 1, step: 0.05, default: 0.6 },
    { key: "scale", labelKey: "scale", min: 0.5, max: 3, step: 0.1, default: 1.4 },
    { key: "chaos", labelKey: "chaos", min: 0, max: 1, step: 0.05, default: 0.35 },
    { key: "thickness", labelKey: "thickness", min: 0.5, max: 3, step: 0.1, default: 1.2 },
  ],
  sketch(p: p5, env: SketchEnv) {
    const { prng, palette, params } = env;
    const unit = unitFactor(env.width, env.height);
    const margin = 48 * unit;
    const stepLen = 3.5 * unit;
    const noiseScale = 0.0016 * params.scale / Math.max(unit, 0.2);
    const curl = 2 + params.chaos * 6;

    let strokes: Stroke[] = [];
    let cursor = 0;

    const inkOf = () => {
      // First ink dominates; the rest season the field.
      const r = prng.next();
      if (r < 0.42) return palette.inks[0];
      return palette.inks[1 + Math.floor((r - 0.42) / 0.58 * (palette.inks.length - 1))];
    };

    const drawStroke = (s: Stroke) => {
      p.stroke(s.ink);
      p.strokeWeight(s.weight);
      let { x, y } = s;
      const c = p.color(s.ink);
      c.setAlpha(s.alpha);
      p.stroke(c);
      for (let i = 0; i < s.steps; i++) {
        const angle =
          p.noise(x * noiseScale, y * noiseScale) * p.TWO_PI * curl;
        const nx = x + Math.cos(angle) * stepLen;
        const ny = y + Math.sin(angle) * stepLen;
        if (
          nx < margin || nx > p.width - margin ||
          ny < margin || ny > p.height - margin
        ) {
          break;
        }
        p.line(x, y, nx, ny);
        x = nx;
        y = ny;
      }
    };

    p.setup = () => {
      p.createCanvas(env.width, env.height);
      p.pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
      p.noiseSeed(prng.int(0, 1_000_000_000));
      p.background(palette.bg);
      p.strokeCap(p.ROUND);
      p.noFill();

      // At least one stroke, or draw() would never reach the completion
      // block and the plate would report "printing" forever on tiny canvases.
      const total = Math.max(
        1,
        Math.round(
          (900 + params.density * 2600) * areaFactor(env.width, env.height),
        ),
      );
      strokes = Array.from({ length: total }, () => ({
        x: prng.range(margin, env.width - margin),
        y: prng.range(margin, env.height - margin),
        ink: inkOf(),
        alpha: prng.range(26, 52),
        weight: params.thickness * prng.range(0.5, 1.4) * unit,
        steps: prng.int(18, 56),
      }));

      if (!env.animate) {
        for (const s of strokes) drawStroke(s);
        cursor = strokes.length;
        env.onDone?.();
        p.noLoop();
      }
    };

    p.draw = () => {
      if (cursor >= strokes.length) return;
      const budget = Math.max(8, Math.ceil(strokes.length / 140));
      const end = Math.min(cursor + budget, strokes.length);
      for (; cursor < end; cursor++) drawStroke(strokes[cursor]);
      if (cursor >= strokes.length) {
        env.onDone?.();
        p.noLoop();
      }
    };
  },
};
