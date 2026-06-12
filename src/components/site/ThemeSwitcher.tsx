"use client";

import { Palette } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DEFAULT_THEME, THEMES, THEME_SWATCHES } from "@/themes/manifest";

/** Ink-set names are proper nouns; they stay the same in every locale. */
const THEME_LABELS: Record<(typeof THEMES)[number], string> = {
  gallery: "Gallery",
  darkroom: "Darkroom",
  blueprint: "Blueprint",
  riso: "Riso",
  ultraviolet: "Ultraviolet",
};

const emptySubscribe = () => () => {};

export function ThemeSwitcher({ label }: { label: string }) {
  const { theme, setTheme } = useTheme();
  // false during SSR/hydration, true after — without a cascading effect
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const current = mounted && theme ? theme : DEFAULT_THEME;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="sm" className="gap-2 font-mono text-xs">
            <Palette aria-hidden="true" />
            <span className="sr-only">{label}: </span>
            <span className="hidden sm:inline">
              {THEME_LABELS[current as keyof typeof THEME_LABELS] ?? current}
            </span>
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuRadioGroup
          value={current}
          onValueChange={(value) => setTheme(value as string)}
        >
          {THEMES.map((name) => (
            <DropdownMenuRadioItem key={name} value={name} className="gap-2">
              <span
                aria-hidden="true"
                className="inline-block size-3.5 rounded-full border border-foreground/20"
                style={{
                  background: `linear-gradient(135deg, ${THEME_SWATCHES[name].bg} 50%, ${THEME_SWATCHES[name].accent} 50%)`,
                }}
              />
              {THEME_LABELS[name]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
