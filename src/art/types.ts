import type p5 from "p5";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Prng } from "@/lib/prng";

export type AlgorithmSlug = keyof Dictionary["algorithms"];

export type ParamLabelKey = keyof Dictionary["params"];

/**
 * Declarative description of one tunable lever of an algorithm. The
 * playground renders its controls directly from this schema.
 */
export interface ParamSpec {
  key: string;
  labelKey: ParamLabelKey;
  min: number;
  max: number;
  step: number;
  default: number;
}

export type ParamValues = Record<string, number>;

/** Inks resolved from the active theme's CSS custom properties. */
export interface ArtPalette {
  /** Plate background (--canvas-bg). */
  bg: string;
  /** The five theme inks (--art-1 … --art-5). */
  inks: string[];
}

export interface SketchEnv {
  width: number;
  height: number;
  seed: string;
  params: ParamValues;
  palette: ArtPalette;
  prng: Prng;
  /**
   * true  → the plate prints progressively over a few seconds;
   * false → the finished print is computed synchronously in one frame
   *          (thumbnails, prefers-reduced-motion).
   * Either way the final plate is identical for a given seed.
   */
  animate: boolean;
  /** Called exactly once, when the print is finished. */
  onDone?: () => void;
}

export interface ArtAlgorithm {
  slug: AlgorithmSlug;
  params: ParamSpec[];
  /** Instance-mode sketch: assigns p.setup / p.draw for this plate. */
  sketch(p: p5, env: SketchEnv): void;
}

export function defaultsOf(algorithm: ArtAlgorithm): ParamValues {
  return Object.fromEntries(
    algorithm.params.map((param) => [param.key, param.default]),
  );
}

/** Clamp arbitrary (e.g. URL-supplied) values into each param's bounds. */
export function clampParams(
  algorithm: ArtAlgorithm,
  values: Partial<ParamValues>,
): ParamValues {
  const result: ParamValues = {};
  for (const spec of algorithm.params) {
    const raw = values[spec.key];
    result[spec.key] =
      typeof raw === "number" && Number.isFinite(raw)
        ? Math.min(spec.max, Math.max(spec.min, raw))
        : spec.default;
  }
  return result;
}

/** Size factor so plates keep their density at any canvas size. */
export function areaFactor(width: number, height: number): number {
  return (width * height) / (1200 * 1200);
}

/** Length factor for stroke weights, margins and step sizes. */
export function unitFactor(width: number, height: number): number {
  return Math.min(width, height) / 1200;
}
