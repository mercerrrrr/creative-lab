import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ALGORITHMS, getAlgorithm, plateNumber } from "@/art/registry";
import type { AlgorithmSlug } from "@/art/types";
import { defaultSeedOf } from "@/components/art/ArtworkCard";
import { PlateViewer } from "@/components/art/PlateViewer";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    ALGORITHMS.map((algorithm) => ({ locale, slug: algorithm.slug })),
  );
}

export default async function ArtworkPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const algorithm = getAlgorithm(slug);
  if (!algorithm) notFound();
  const dict = getDictionary(locale);
  const entry = dict.algorithms[algorithm.slug as AlgorithmSlug];
  const number = plateNumber(algorithm.slug);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <Link
        href={`/${locale}/gallery`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {dict.artwork.back}
      </Link>

      <div className="grid gap-10 pt-6 lg:grid-cols-[3fr_2fr]">
        <PlateViewer
          slug={algorithm.slug}
          defaultSeed={defaultSeedOf(algorithm.slug)}
          playgroundHref={`/${locale}/playground?a=${algorithm.slug}`}
          labels={{
            title: entry.title,
            canvasAlt: dict.common.canvasAlt,
            seedLabel: dict.artwork.seedLabel,
            seedPlaceholder: dict.artwork.seedPlaceholder,
            seedHint: dict.artwork.seedHint,
            regenerate: dict.artwork.regenerate,
            exportPng: dict.artwork.exportPng,
            share: dict.artwork.share,
            shareCopied: dict.artwork.shareCopied,
            openInPlayground: dict.artwork.openInPlayground,
          }}
        />

        <aside className="space-y-8">
          <header className="space-y-2">
            <p className="lab-label">
              {dict.gallery.plate} {number}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl">{entry.title}</h1>
            <p className="text-muted-foreground italic">{entry.tagline}</p>
          </header>

          <section className="space-y-2">
            <h2 className="lab-label">{dict.artwork.method}</h2>
            <p className="leading-relaxed">{entry.description}</p>
          </section>

          <section className="space-y-3">
            <h2 className="lab-label">{dict.artwork.parameters}</h2>
            <dl className="space-y-2">
              {algorithm.params.map((param) => (
                <div
                  key={param.key}
                  className="flex items-baseline justify-between gap-4 border-b border-border pb-2"
                >
                  <dt className="text-sm">{dict.params[param.labelKey]}</dt>
                  <dd className="font-mono text-sm text-muted-foreground">
                    {param.default}
                    <span className="px-1 text-muted-foreground/50">/</span>
                    {param.min}–{param.max}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
