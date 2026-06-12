import { describe, expect, test } from "vitest";
import { locales, defaultLocale, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { en } from "@/i18n/dictionaries/en";
import { ru } from "@/i18n/dictionaries/ru";

/** Collect every leaf key of a nested dictionary as dot-paths. */
function leafPaths(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object") {
      return leafPaths(value as Record<string, unknown>, path);
    }
    return [path];
  });
}

function leafValues(obj: Record<string, unknown>): string[] {
  return Object.values(obj).flatMap((value) => {
    if (value !== null && typeof value === "object") {
      return leafValues(value as Record<string, unknown>);
    }
    return [String(value)];
  });
}

describe("i18n config", () => {
  test("supports exactly en and ru with en as default", () => {
    expect(locales).toEqual(["en", "ru"]);
    expect(defaultLocale).toBe("en");
  });

  test("isLocale narrows correctly", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("ru")).toBe(true);
    expect(isLocale("de")).toBe(false);
    expect(isLocale("")).toBe(false);
  });
});

describe("dictionary parity", () => {
  test("ru has exactly the same deep key set as en", () => {
    expect(leafPaths(ru).sort()).toEqual(leafPaths(en).sort());
  });

  test("no empty strings in either dictionary", () => {
    for (const dict of [en, ru]) {
      for (const value of leafValues(dict)) {
        expect(value.trim()).not.toBe("");
      }
    }
  });

  test("no untranslated TODO markers", () => {
    for (const dict of [en, ru]) {
      for (const value of leafValues(dict)) {
        expect(value).not.toMatch(/TODO|FIXME|XXX/);
      }
    }
  });

  test("ru leaf values actually differ from en for most keys", () => {
    const enLeaves = leafValues(en);
    const ruLeaves = leafValues(ru);
    const identical = enLeaves.filter((v, i) => v === ruLeaves[i]).length;
    // Brand names and seeds may match; the bulk of the copy must be translated.
    expect(identical / enLeaves.length).toBeLessThan(0.2);
  });
});

describe("getDictionary", () => {
  test("returns the matching dictionary per locale", () => {
    expect(getDictionary("en")).toBe(en);
    expect(getDictionary("ru")).toBe(ru);
  });
});
