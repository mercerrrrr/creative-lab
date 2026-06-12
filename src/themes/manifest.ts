/**
 * Creative Lab theme manifest.
 *
 * Theme names are the values of the `data-theme` attribute managed by
 * next-themes. Every theme must define every token in REQUIRED_TOKENS inside
 * src/app/globals.css — tests/themes.test.ts enforces this.
 */
export const THEMES = [
  "gallery",
  "darkroom",
  "blueprint",
  "riso",
  "ultraviolet",
] as const;

export type ThemeName = (typeof THEMES)[number];

export const DEFAULT_THEME: ThemeName = "gallery";

/** Themes whose surfaces are dark (used by the `dark` Tailwind variant). */
export const DARK_THEMES: readonly ThemeName[] = [
  "darkroom",
  "blueprint",
  "ultraviolet",
];

/** Swatch shown in the theme switcher next to each theme name. */
export const THEME_SWATCHES: Record<ThemeName, { bg: string; accent: string }> = {
  gallery: { bg: "#f7f4ee", accent: "#c9401a" },
  darkroom: { bg: "#141210", accent: "#ff4f38" },
  blueprint: { bg: "#0f2742", accent: "#57c7e8" },
  riso: { bg: "#f8f3e6", accent: "#d81b74" },
  ultraviolet: { bg: "#160f2b", accent: "#c8f94a" },
};

export const REQUIRED_TOKENS = [
  "--background",
  "--foreground",
  "--card",
  "--card-foreground",
  "--popover",
  "--popover-foreground",
  "--primary",
  "--primary-foreground",
  "--secondary",
  "--secondary-foreground",
  "--muted",
  "--muted-foreground",
  "--accent",
  "--accent-foreground",
  "--destructive",
  "--destructive-foreground",
  "--border",
  "--input",
  "--ring",
  "--radius",
  "--canvas-bg",
  "--art-1",
  "--art-2",
  "--art-3",
  "--art-4",
  "--art-5",
] as const;
