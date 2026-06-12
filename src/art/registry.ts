import { flowField } from "@/art/algorithms/flow-field";
import { interference } from "@/art/algorithms/interference";
import { orbits } from "@/art/algorithms/orbits";
import { particleDrift } from "@/art/algorithms/particle-drift";
import { subdivision } from "@/art/algorithms/subdivision";
import type { ArtAlgorithm } from "@/art/types";

/** The five plates of the archive, in catalogue order. */
export const ALGORITHMS: readonly ArtAlgorithm[] = [
  flowField,
  particleDrift,
  subdivision,
  interference,
  orbits,
];

export function getAlgorithm(slug: string): ArtAlgorithm | undefined {
  return ALGORITHMS.find((algorithm) => algorithm.slug === slug);
}

/** Catalogue number of a plate, e.g. "01". */
export function plateNumber(slug: string): string {
  const index = ALGORITHMS.findIndex((algorithm) => algorithm.slug === slug);
  return String(index + 1).padStart(2, "0");
}
