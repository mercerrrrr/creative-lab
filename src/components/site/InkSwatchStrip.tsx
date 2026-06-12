import type { ThemeName } from "@/themes/manifest";
import { cn } from "@/lib/utils";

/**
 * A theme's ink row: the plate background followed by the five inks, read
 * from the theme's own CSS custom properties via [data-theme] scoping.
 */
export function InkSwatchStrip({
  theme,
  className,
}: {
  theme: ThemeName;
  className?: string;
}) {
  return (
    <span data-theme={theme} aria-hidden="true" className={cn("flex", className)}>
      <span className="h-full flex-2" style={{ background: "var(--canvas-bg)" }} />
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className="h-full flex-1"
          style={{ background: `var(--art-${i})` }}
        />
      ))}
    </span>
  );
}
