import Link from "next/link";
import { plateNumber } from "@/art/registry";
import type { AlgorithmSlug, ParamValues } from "@/art/types";
import { CanvasHost } from "@/components/art/CanvasHost";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { fill } from "@/lib/format";

/** Lighter settings so static thumbnails render in a few milliseconds. */
const THUMB_PARAMS: Partial<Record<AlgorithmSlug, Partial<ParamValues>>> = {
  "flow-field": { density: 0.45 },
  "particle-drift": { count: 280, trail: 220 },
  orbits: { trail: 1600 },
};

export function defaultSeedOf(slug: AlgorithmSlug): string {
  return `plate-${plateNumber(slug)}`;
}

export function ArtworkCard({
  locale,
  slug,
  dict,
  headingLevel = "h3",
}: {
  locale: Locale;
  slug: AlgorithmSlug;
  dict: Dictionary;
  /** h2 directly under a page h1 (gallery), h3 under a section h2 (home). */
  headingLevel?: "h2" | "h3";
}) {
  const entry = dict.algorithms[slug];
  const number = plateNumber(slug);
  const seed = defaultSeedOf(slug);
  const Heading = headingLevel;

  return (
    <Link
      href={`/${locale}/gallery/${slug}`}
      className="group block border border-border bg-card transition-colors hover:border-accent focus-visible:border-accent"
    >
      <CanvasHost
        slug={slug}
        seed={seed}
        params={THUMB_PARAMS[slug]}
        animate={false}
        label={fill(dict.common.canvasAlt, { title: entry.title, seed })}
        className="aspect-4/5 w-full"
      />
      <div className="space-y-1 border-t border-border p-4">
        <p className="lab-label">
          {dict.gallery.plate} {number}
        </p>
        <Heading className="font-serif text-2xl text-balance group-hover:text-accent">
          {entry.title}
        </Heading>
        <p className="text-sm text-pretty text-muted-foreground">{entry.tagline}</p>
      </div>
    </Link>
  );
}
