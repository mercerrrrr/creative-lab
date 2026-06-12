import type p5 from "p5";
import { unitFactor, type ArtAlgorithm, type SketchEnv } from "@/art/types";

interface Cell {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "solid" | "hatch" | "outline" | "paper";
  ink: string;
  hatchAngle: 0 | 45 | 90;
  hatchGap: number;
}

/**
 * A sheet that keeps cutting itself: recursive subdivision plans every cell
 * from the seed, then the cells are inked one by one in shuffled order —
 * solid, hatched, outlined or left as paper.
 */
export const subdivision: ArtAlgorithm = {
  slug: "subdivision",
  params: [
    { key: "depth", labelKey: "depth", min: 3, max: 7, step: 1, default: 5 },
    { key: "chaos", labelKey: "chaos", min: 0, max: 1, step: 0.05, default: 0.5 },
    { key: "density", labelKey: "density", min: 0.2, max: 1, step: 0.05, default: 0.6 },
  ],
  sketch(p: p5, env: SketchEnv) {
    const { prng, palette, params } = env;
    const unit = unitFactor(env.width, env.height);
    const margin = 56 * unit;
    const gutter = 5 * unit;

    let cells: Cell[] = [];
    let cursor = 0;

    const plan = (x: number, y: number, w: number, h: number, level: number) => {
      const minSide = 60 * unit;
      const stop =
        level >= params.depth ||
        (level > 1 && prng.next() < 0.16) ||
        (w < minSide && h < minSide);
      if (stop) {
        const r = prng.next();
        const solidCut = params.density * 0.4;
        const hatchCut = solidCut + 0.3;
        const outlineCut = hatchCut + 0.18;
        cells.push({
          x, y, w, h,
          kind:
            r < solidCut ? "solid" :
            r < hatchCut ? "hatch" :
            r < outlineCut ? "outline" : "paper",
          ink: prng.next() < 0.5
            ? palette.inks[0]
            : palette.inks[prng.int(1, palette.inks.length - 1)],
          hatchAngle: prng.pick([0, 45, 90] as const),
          hatchGap: prng.range(5, 11) * unit,
        });
        return;
      }
      const vertical = w > h ? true : h > w ? false : prng.next() < 0.5;
      const t = Math.min(0.8, Math.max(0.2, 0.5 + (prng.next() - 0.5) * 0.9 * params.chaos));
      if (vertical) {
        const cut = w * t;
        plan(x, y, cut - gutter / 2, h, level + 1);
        plan(x + cut + gutter / 2, y, w - cut - gutter / 2, h, level + 1);
      } else {
        const cut = h * t;
        plan(x, y, w, cut - gutter / 2, level + 1);
        plan(x, y + cut + gutter / 2, w, h - cut - gutter / 2, level + 1);
      }
    };

    /** Hatch an axis-aligned rect with clipped parallel lines. */
    const hatch = (c: Cell) => {
      p.strokeWeight(1.4 * unit);
      const col = p.color(c.ink);
      col.setAlpha(210);
      p.stroke(col);
      if (c.hatchAngle === 0) {
        for (let yy = c.y + c.hatchGap; yy < c.y + c.h; yy += c.hatchGap) {
          p.line(c.x, yy, c.x + c.w, yy);
        }
      } else if (c.hatchAngle === 90) {
        for (let xx = c.x + c.hatchGap; xx < c.x + c.w; xx += c.hatchGap) {
          p.line(xx, c.y, xx, c.y + c.h);
        }
      } else {
        // 45°: lines x + y = k clipped to the rect
        const gap = c.hatchGap * Math.SQRT2;
        for (let k = c.x + c.y + gap; k < c.x + c.w + c.y + c.h; k += gap) {
          const x1 = Math.max(c.x, k - (c.y + c.h));
          const y1 = k - x1;
          const x2 = Math.min(c.x + c.w, k - c.y);
          const y2 = k - x2;
          if (x1 <= x2) p.line(x1, y1, x2, y2);
        }
      }
    };

    const drawCell = (c: Cell) => {
      if (c.kind === "solid") {
        p.noStroke();
        p.fill(c.ink);
        p.rect(c.x, c.y, c.w, c.h);
      } else if (c.kind === "hatch") {
        hatch(c);
      } else if (c.kind === "outline") {
        p.noFill();
        p.strokeWeight(1.6 * unit);
        const col = p.color(c.ink);
        col.setAlpha(190);
        p.stroke(col);
        p.rect(c.x, c.y, c.w, c.h);
      }
      // "paper" cells stay untouched — negative space is part of the plan
    };

    p.setup = () => {
      p.createCanvas(env.width, env.height);
      p.pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
      p.background(palette.bg);

      plan(margin, margin, env.width - margin * 2, env.height - margin * 2, 0);
      cells = prng.shuffle(cells);

      if (!env.animate) {
        for (const c of cells) drawCell(c);
        cursor = cells.length;
        env.onDone?.();
        p.noLoop();
      }
    };

    p.draw = () => {
      if (cursor >= cells.length) return;
      const budget = Math.max(1, Math.ceil(cells.length / 90));
      const end = Math.min(cursor + budget, cells.length);
      for (; cursor < end; cursor++) drawCell(cells[cursor]);
      if (cursor >= cells.length) {
        env.onDone?.();
        p.noLoop();
      }
    };
  },
};
