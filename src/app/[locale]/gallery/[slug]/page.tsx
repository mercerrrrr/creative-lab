import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ALGORITHMS, getAlgorithm, plateNumber } from "@/art/registry";
import type { AlgorithmSlug } from "@/art/types";
import { defaultSeedOf } from "@/components/art/ArtworkCard";
import { PlateViewer } from "@/components/art/PlateViewer";
import { JsonLd } from "@/components/seo/JsonLd";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata, SITE_URL } from "@/lib/metadata";

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    ALGORITHMS.map((algorithm) => ({ locale, slug: algorithm.slug })),
  );
}

// Unknown slugs must reach the notFound() guard below so the styled
// [locale]/not-found.tsx renders instead of Next's bare default 404.
export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const algorithm = getAlgorithm(slug);
  if (!algorithm) return {};
  const dict = getDictionary(locale);
  const entry = dict.algorithms[algorithm.slug as AlgorithmSlug];
  return pageMetadata({
    locale,
    path: `/gallery/${algorithm.slug}`,
    title: `${entry.title} — ${dict.gallery.plate} ${plateNumber(algorithm.slug)}`,
    description: entry.description,
    ogImage: "gallery.png",
  });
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

  const pageUrl = `${SITE_URL}/${locale}/gallery/${algorithm.slug}`;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "VisualArtwork",
          name: entry.title,
          description: entry.description,
          url: pageUrl,
          inLanguage: locale,
          artform: "Generative art",
          artMedium: "Algorithmic drawing (p5.js)",
          creator: { "@type": "Organization", name: dict.site.name },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: dict.nav.gallery,
              item: `${SITE_URL}/${locale}/gallery`,
            },
            { "@type": "ListItem", position: 2, name: entry.title, item: pageUrl },
          ],
        }}
      />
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
            <h1 className="font-serif text-4xl text-balance sm:text-5xl">{entry.title}</h1>
            <p className="text-pretty text-muted-foreground italic">{entry.tagline}</p>
          </header>

          <section className="space-y-2">
            <h2 className="lab-label">{dict.artwork.method}</h2>
            <p className="leading-relaxed text-pretty">{entry.description}</p>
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
