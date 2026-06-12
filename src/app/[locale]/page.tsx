import Link from "next/link";
import { plateNumber } from "@/art/registry";
import { ArtworkCard } from "@/components/art/ArtworkCard";
import { CanvasHost } from "@/components/art/CanvasHost";
import { JsonLd } from "@/components/seo/JsonLd";
import { InkSwatchStrip } from "@/components/site/InkSwatchStrip";
import { Button } from "@/components/ui/button";
import { locales } from "@/i18n/config";
import { requireLocale } from "@/i18n/get-dictionary";
import { fill } from "@/lib/format";
import { localizedPageMetadata, SITE_URL } from "@/lib/metadata";
import { THEMES } from "@/themes/manifest";

const HERO_SEED = "creative-lab";
const FEATURED = ["flow-field", "interference", "orbits"] as const;

export const generateMetadata = localizedPageMetadata("", "home", "home.png");

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale, dict } = await requireLocale(params);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: dict.site.name,
          description: dict.meta.home.description,
          url: `${SITE_URL}/${locale}`,
          inLanguage: [...locales],
        }}
      />
      {/* Hero: text column + a plate printing itself live */}
      <section className="grid items-center gap-10 py-14 lg:grid-cols-[7fr_5fr] lg:py-20">
        <div className="space-y-6">
          <p className="lab-label">{dict.home.overline}</p>
          <h1 className="font-serif text-5xl leading-[1.05] text-balance sm:text-7xl">
            {dict.home.titleA}
            <br />
            <span className="text-accent">{dict.home.titleB}</span>
          </h1>
          <p className="max-w-xl text-lg text-pretty text-muted-foreground">
            {dict.home.lead}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button render={<Link href={`/${locale}/gallery`} />} size="lg">
              {dict.home.ctaGallery}
            </Button>
            <Button
              render={<Link href={`/${locale}/playground`} />}
              variant="outline"
              size="lg"
            >
              {dict.home.ctaPlayground}
            </Button>
          </div>
        </div>

        <figure className="space-y-2">
          <CanvasHost
            slug="flow-field"
            seed={HERO_SEED}
            label={fill(dict.common.canvasAlt, {
              title: dict.algorithms["flow-field"].title,
              seed: HERO_SEED,
            })}
            className="aspect-4/5 w-full border border-border shadow-sm"
          />
          <figcaption className="flex justify-between font-mono text-xs text-muted-foreground">
            <span>
              {dict.gallery.plate} {plateNumber("flow-field")} —{" "}
              {dict.algorithms["flow-field"].title}
            </span>
            <span>
              {dict.common.seed}: {HERO_SEED}
            </span>
          </figcaption>
        </figure>
      </section>

      {/* Stats strip */}
      <section className="grid grid-cols-3 border-y border-border py-6">
        {[
          ["05", dict.home.statPlates],
          ["05", dict.home.statThemes],
          ["∞", dict.home.statSeeds],
        ].map(([value, label]) => (
          <div key={label} className="space-y-1 text-center">
            <p className="font-serif text-3xl text-accent sm:text-5xl">{value}</p>
            <p className="text-xs text-muted-foreground sm:text-sm">{label}</p>
          </div>
        ))}
      </section>

      {/* Featured plates */}
      <section className="space-y-8 py-16">
        <header className="max-w-2xl space-y-2">
          <h2 className="font-serif text-3xl text-balance sm:text-5xl">
            {dict.home.featuredTitle}
          </h2>
          <p className="text-pretty text-muted-foreground">{dict.home.featuredLead}</p>
        </header>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED.map((slug) => (
            <ArtworkCard key={slug} locale={locale} slug={slug} dict={dict} />
          ))}
        </div>
      </section>

      {/* One archive, five inks */}
      <section className="space-y-6 border-t border-border py-16">
        <header className="max-w-2xl space-y-2">
          <h2 className="font-serif text-3xl text-balance sm:text-5xl">
            {dict.home.sectionThemes}
          </h2>
          <p className="text-pretty text-muted-foreground">{dict.home.sectionThemesLead}</p>
        </header>
        <ul className="grid gap-3 sm:grid-cols-5">
          {THEMES.map((theme) => (
            <li
              key={theme}
              data-theme={theme}
              className="space-y-0 overflow-hidden rounded-md border border-border"
            >
              <InkSwatchStrip theme={theme} className="h-16" />
              <span
                className="block px-3 py-2 font-mono text-xs capitalize"
                style={{ background: "var(--background)", color: "var(--foreground)" }}
              >
                {theme}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
