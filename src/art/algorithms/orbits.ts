import type p5 from "p5";
import { unitFactor, type ArtAlgorithm, type SketchEnv } from "@/art/types";

interface Rotor {
  radius: number;
  freq: number;
  phase: number;
}

/**
 * Celestial mechanics as drawing practice: a pen hangs off a chain of rotors
 * with near-commensurate periods. Period against period yields rosettes,
 * knots and near-misses; gentle damping pulls the line slowly inward until
 * the print ends.
 */
export const orbits: ArtAlgorithm = {
  slug: "orbits",
  params: [
    { key: "count", labelKey: "count", min: 2, max: 5, step: 1, default: 3 },
    { key: "trail", labelKey: "trail", min: 800, max: 4000, step: 100, default: 2200 },
    { key: "scale", labelKey: "scale", min: 0.4, max: 1.2, step: 0.05, default: 0.8 },
    { key: "thickness", labelKey: "thickness", min: 0.5, max: 2.5, step: 0.1, default: 1 },
  ],
  sketch(p: p5, env: SketchEnv) {
    const { prng, palette, params } = env;
    const unit = unitFactor(env.width, env.height);
    const totalSteps = Math.round(params.trail);
    const dt = 0.012;
    const damping = 0.12 / totalSteps;

    let rotors: Rotor[] = [];
    let step = 0;
    let prev: { x: number; y: number } | null = null;

    const positionAt = (t: number) => {
      let x = 0;
      let y = 0;
      const decay = Math.exp(-damping * t * 60);
      for (const r of rotors) {
        x += r.radius * decay * Math.cos(r.freq * t + r.phase);
        y += r.radius * decay * Math.sin(r.freq * t + r.phase);
      }
      return { x: env.width / 2 + x, y: env.height / 2 + y };
    };

    const drawSegment = () => {
      const t = step * dt;
      const pos = positionAt(t);
      if (prev) {
        // ink shifts slowly through the palette as the pen travels
        const inkIndex = Math.floor((step / totalSteps) * palette.inks.length * 1.999) %
          palette.inks.length;
        const col = p.color(palette.inks[inkIndex]);
        col.setAlpha(78);
        p.stroke(col);
        p.line(prev.x, prev.y, pos.x, pos.y);
      }
      prev = pos;
      step++;
    };

    p.setup = () => {
      p.createCanvas(env.width, env.height);
      p.pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
      p.background(palette.bg);
      p.strokeCap(p.ROUND);
      p.strokeWeight(params.thickness * unit);
      p.noFill();

      const maxR = Math.min(env.width, env.height) * 0.42 * params.scale;
      // URL-supplied counts are clamped but not snapped to the step — round
      // once and compare indices against the rounded value.
      const rotorCount = Math.round(params.count);
      let remaining = maxR;
      rotors = Array.from({ length: rotorCount }, (_, i) => {
        const radius = i === rotorCount - 1
          ? remaining
          : remaining * prng.range(0.4, 0.65);
        remaining -= radius;
        return {
          radius,
          // near-integer ratios with a light detune — the near-miss is the art
          freq: (prng.int(1, 7) + (prng.next() - 0.5) * 0.12) * (prng.next() < 0.5 ? 1 : -1),
          phase: prng.range(0, Math.PI * 2),
        };
      });

      if (!env.animate) {
        while (step < totalSteps) drawSegment();
        env.onDone?.();
        p.noLoop();
      }
    };

    p.draw = () => {
      if (step >= totalSteps) return;
      // ~5 s print at 60 fps regardless of trail length
      const budget = Math.max(4, Math.ceil(totalSteps / 300));
      for (let i = 0; i < budget && step < totalSteps; i++) drawSegment();
      if (step >= totalSteps) {
        env.onDone?.();
        p.noLoop();
      }
    };
  },
};
