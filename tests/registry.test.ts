import { describe, expect, test } from "vitest";
import { ALGORITHMS, getAlgorithm } from "@/art/registry";
import { en } from "@/i18n/dictionaries/en";

describe("algorithm registry", () => {
  test("contains the five plates of the archive", () => {
    expect(ALGORITHMS.map((a) => a.slug).sort()).toEqual([
      "flow-field",
      "interference",
      "orbits",
      "particle-drift",
      "subdivision",
    ]);
  });

  test("slugs are unique", () => {
    const slugs = ALGORITHMS.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  test("getAlgorithm resolves by slug and rejects unknowns", () => {
    expect(getAlgorithm("flow-field")?.slug).toBe("flow-field");
    expect(getAlgorithm("does-not-exist")).toBeUndefined();
  });

  test("every algorithm has localized title, tagline and description", () => {
    for (const algorithm of ALGORITHMS) {
      const entry = en.algorithms[algorithm.slug];
      expect(entry, `dictionary entry for ${algorithm.slug}`).toBeDefined();
      expect(entry.title).toBeTruthy();
      expect(entry.tagline).toBeTruthy();
      expect(entry.description).toBeTruthy();
    }
  });

  test("every param has a label in the dictionary and sane bounds", () => {
    for (const algorithm of ALGORITHMS) {
      expect(algorithm.params.length).toBeGreaterThanOrEqual(3);
      for (const param of algorithm.params) {
        expect(
          en.params[param.labelKey],
          `params.${param.labelKey} used by ${algorithm.slug}`,
        ).toBeDefined();
        expect(param.min).toBeLessThan(param.max);
        expect(param.step).toBeGreaterThan(0);
        expect(param.default).toBeGreaterThanOrEqual(param.min);
        expect(param.default).toBeLessThanOrEqual(param.max);
      }
    }
  });

  test("param keys are unique within each algorithm", () => {
    for (const algorithm of ALGORITHMS) {
      const keys = algorithm.params.map((p) => p.key);
      expect(new Set(keys).size).toBe(keys.length);
    }
  });
});
