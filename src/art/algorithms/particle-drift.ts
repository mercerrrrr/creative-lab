import type p5 from "p5";
import {
  areaFactor,
  unitFactor,
  type ArtAlgorithm,
  type SketchEnv,
} from "@/art/types";

interface Grain {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ink: string;
  weight: number;
}

/**
 * Sediment of motion: grains drift down under soft gravity, nudged sideways
 * by noise, and deposit ink at every step. Trails pile into dunes near the
 * bottom where drag grows. A fixed number of steps ends the print.
 */
export const particleDrift: ArtAlgorithm = {
  slug: "particle-drift",
  params: [
    { key: "count", labelKey: "count", min: 100, max: 900, step: 20, default: 420 },
    { key: "speed", labelKey: "speed", min: 0.3, max: 2, step: 0.05, default: 1 },
    { key: "chaos", labelKey: "chaos", min: 0, max: 1, step: 0.05, default: 0.4 },
    { key: "trail", labelKey: "trail", min: 100, max: 500, step: 10, default: 280 },
  ],
  sketch(p: p5, env: SketchEnv) {
    const { prng, palette, params } = env;
    const unit = unitFactor(env.width, env.height);
    const totalSteps = Math.round(params.trail);
    const gravity = 0.5 * params.speed * unit;
    const noiseScale = 0.0035 / Math.max(unit, 0.2);

    let grains: Grain[] = [];
    let step = 0;

    const advance = () => {
      for (const g of grains) {
        const lateral =
          (p.noise(g.x * noiseScale, g.y * noiseScale, step * 0.004) - 0.5) *
          2.4 * params.chaos * unit;
        // drag grows toward the floor — grains settle instead of escaping
        const depth = g.y / p.height;
        const drag = 1 - 0.75 * depth * depth;
        g.vx = (g.vx + lateral) * 0.92;
        g.vy = (g.vy + gravity * drag) * 0.9;
        const nx = g.x + g.vx;
        const ny = g.y + g.vy;
        const c = p.color(g.ink);
        c.setAlpha(20);
        p.stroke(c);
        p.strokeWeight(g.weight);
        p.line(g.x, g.y, nx, ny);
        g.x = (nx + p.width) % p.width;
        g.y = Math.min(ny, p.height - 2 * unit);
      }
      step++;
    };

    p.setup = () => {
      p.createCanvas(env.width, env.height);
      p.pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
      p.noiseSeed(prng.int(0, 1_000_000_000));
      p.background(palette.bg);
      p.strokeCap(p.ROUND);

      const count = Math.round(params.count * areaFactor(env.width, env.height));
      grains = Array.from({ length: Math.max(60, count) }, () => ({
        x: prng.range(0, env.width),
        y: prng.range(-env.height * 0.1, env.height * 0.66),
        vx: prng.range(-0.3, 0.3) * unit,
        vy: prng.range(0, 0.6) * unit,
        ink: prng.next() < 0.55
          ? palette.inks[0]
          : palette.inks[prng.int(1, palette.inks.length - 1)],
        weight: prng.range(0.8, 2.0) * unit,
      }));

      if (!env.animate) {
        while (step < totalSteps) advance();
        env.onDone?.();
        p.noLoop();
      }
    };

    p.draw = () => {
      if (step >= totalSteps) return;
      // ~6 s print at 60 fps regardless of trail length
      const budget = Math.max(1, Math.ceil(totalSteps / 360));
      for (let i = 0; i < budget && step < totalSteps; i++) advance();
      if (step >= totalSteps) {
        env.onDone?.();
        p.noLoop();
      }
    };
  },
};
