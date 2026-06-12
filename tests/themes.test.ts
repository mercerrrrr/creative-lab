import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  THEMES,
  DEFAULT_THEME,
  DARK_THEMES,
  THEME_SWATCHES,
  REQUIRED_TOKENS,
} from "@/themes/manifest";

const css = readFileSync(
  path.resolve(__dirname, "../src/app/globals.css"),
  "utf-8",
);

/**
 * Extract the body of the rule whose selector is [data-theme="name"]
 * (optionally preceded by `:root,` for the default theme). Requiring `{`
 * right after the selector avoids matching the @custom-variant line.
 */
function themeBlock(theme: string): string {
  const pattern = new RegExp(
    String.raw`(?:^|\n)(?::root\s*,\s*)?\[data-theme="${theme}"\]\s*\{([^}]*)\}`,
  );
  const match = css.match(pattern);
  if (!match) throw new Error(`No CSS block found for theme "${theme}"`);
  return match[1];
}

describe("theme token coverage", () => {
  for (const theme of THEMES) {
    test(`theme "${theme}" defines every required token`, () => {
      const block = themeBlock(theme);
      for (const token of REQUIRED_TOKENS) {
        expect(block, `${theme} is missing ${token}`).toMatch(
          new RegExp(String.raw`${token}\s*:`),
        );
      }
    });
  }

  test("default theme is also applied to :root", () => {
    const pattern = new RegExp(
      String.raw`:root\s*,\s*\[data-theme="${DEFAULT_THEME}"\]`,
    );
    expect(css).toMatch(pattern);
  });
});

describe("theme manifest consistency", () => {
  test("default theme is a known theme", () => {
    expect(THEMES).toContain(DEFAULT_THEME);
  });

  test("dark themes are a subset of all themes and exclude the default", () => {
    for (const theme of DARK_THEMES) {
      expect(THEMES).toContain(theme);
    }
    expect(DARK_THEMES).not.toContain(DEFAULT_THEME);
  });

  test("every theme has a switcher swatch", () => {
    for (const theme of THEMES) {
      expect(THEME_SWATCHES[theme]?.bg).toMatch(/^#[0-9a-f]{6}$/i);
      expect(THEME_SWATCHES[theme]?.accent).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  test("dark variant in CSS covers exactly the DARK_THEMES list", () => {
    const variantLine = css.match(/@custom-variant dark[^;]*;/)?.[0] ?? "";
    for (const theme of DARK_THEMES) {
      expect(variantLine).toContain(`[data-theme="${theme}"]`);
    }
    for (const theme of THEMES.filter((t) => !DARK_THEMES.includes(t))) {
      expect(variantLine).not.toContain(`[data-theme="${theme}"]`);
    }
  });

  test("color-scheme: dark rule covers exactly the DARK_THEMES list", () => {
    const rule = css.match(/(?:html\[data-theme="[^"]+"\],?\s*)+\{\s*color-scheme:\s*dark;/)?.[0] ?? "";
    for (const theme of DARK_THEMES) {
      expect(rule, `color-scheme rule must include ${theme}`).toContain(
        `html[data-theme="${theme}"]`,
      );
    }
    for (const theme of THEMES.filter((t) => !DARK_THEMES.includes(t))) {
      expect(rule).not.toContain(`html[data-theme="${theme}"]`);
    }
  });
});
