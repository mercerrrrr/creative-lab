import { describe, expect, test } from "vitest";
import { createPrng } from "@/lib/prng";

describe("createPrng determinism", () => {
  test("same seed produces the identical sequence", () => {
    const a = createPrng("creative-lab");
    const b = createPrng("creative-lab");
    const seqA = Array.from({ length: 50 }, () => a.next());
    const seqB = Array.from({ length: 50 }, () => b.next());
    expect(seqA).toEqual(seqB);
  });

  test("different seeds diverge", () => {
    const a = createPrng("seed-one");
    const b = createPrng("seed-two");
    const seqA = Array.from({ length: 10 }, () => a.next());
    const seqB = Array.from({ length: 10 }, () => b.next());
    expect(seqA).not.toEqual(seqB);
  });

  test("next() stays within [0, 1)", () => {
    const rng = createPrng("bounds");
    for (let i = 0; i < 1000; i++) {
      const v = rng.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe("helpers", () => {
  test("range(min, max) stays within bounds", () => {
    const rng = createPrng("range");
    for (let i = 0; i < 1000; i++) {
      const v = rng.range(-3, 7);
      expect(v).toBeGreaterThanOrEqual(-3);
      expect(v).toBeLessThan(7);
    }
  });

  test("int(min, max) is integer and inclusive of both ends", () => {
    const rng = createPrng("int");
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) {
      const v = rng.int(1, 4);
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(4);
      seen.add(v);
    }
    expect([...seen].sort()).toEqual([1, 2, 3, 4]);
  });

  test("pick returns elements of the array, deterministically per seed", () => {
    const items = ["a", "b", "c", "d"];
    const first = Array.from({ length: 20 }, () => createPrng("pick"))[0];
    const picks = Array.from({ length: 20 }, () => first.pick(items));
    for (const p of picks) expect(items).toContain(p);
    const again = createPrng("pick");
    expect(Array.from({ length: 20 }, () => again.pick(items))).toEqual(picks);
  });

  test("shuffle keeps all elements and is seed-stable", () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8];
    const a = createPrng("shuffle").shuffle(items);
    const b = createPrng("shuffle").shuffle(items);
    expect(a).toEqual(b);
    expect([...a].sort((x, y) => x - y)).toEqual(items);
    // original must not be mutated
    expect(items).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  test("gaussian approximates the requested mean and deviation", () => {
    const rng = createPrng("gaussian");
    const n = 5000;
    const samples = Array.from({ length: n }, () => rng.gaussian(10, 2));
    const mean = samples.reduce((s, v) => s + v, 0) / n;
    const sd = Math.sqrt(
      samples.reduce((s, v) => s + (v - mean) ** 2, 0) / n,
    );
    expect(mean).toBeGreaterThan(9.8);
    expect(mean).toBeLessThan(10.2);
    expect(sd).toBeGreaterThan(1.8);
    expect(sd).toBeLessThan(2.2);
  });

  test("fork produces independent but deterministic sub-streams", () => {
    const a = createPrng("root").fork("layer-1");
    const b = createPrng("root").fork("layer-1");
    const c = createPrng("root").fork("layer-2");
    const seqA = Array.from({ length: 10 }, () => a.next());
    const seqB = Array.from({ length: 10 }, () => b.next());
    const seqC = Array.from({ length: 10 }, () => c.next());
    expect(seqA).toEqual(seqB);
    expect(seqA).not.toEqual(seqC);
  });

  test("forking does not disturb the parent stream", () => {
    const plain = createPrng("parent");
    const before = Array.from({ length: 5 }, () => plain.next());

    const forked = createPrng("parent");
    forked.fork("child");
    const after = Array.from({ length: 5 }, () => forked.next());

    expect(after).toEqual(before);
  });
});
