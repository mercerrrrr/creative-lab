"use client";

import { ThemeProvider, useTheme } from "next-themes";
import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  DEFAULT_THEME,
  THEMES,
  THEME_SWATCHES,
  type ThemeName,
} from "@/themes/manifest";

/** Keep <meta name="theme-color"> in step with the active ink set, so the
 * browser chrome doesn't stay cream over a darkroom page. */
function ThemeColorSync() {
  const { theme } = useTheme();

  useEffect(() => {
    const swatch = THEME_SWATCHES[(theme ?? DEFAULT_THEME) as ThemeName];
    if (!swatch) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute("content", swatch.bg);
  }, [theme]);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="data-theme"
      themes={[...THEMES]}
      defaultTheme={DEFAULT_THEME}
      enableSystem={false}
      disableTransitionOnChange
    >
      <TooltipProvider>
        <ThemeColorSync />
        {children}
        <Toaster position="bottom-center" />
      </TooltipProvider>
    </ThemeProvider>
  );
}
