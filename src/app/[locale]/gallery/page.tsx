import { ALGORITHMS } from "@/art/registry";
import { ArtworkCard } from "@/components/art/ArtworkCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { requireLocale } from "@/i18n/get-dictionary";
import { localizedPageMetadata, SITE_URL } from "@/lib/metadata";

export const generateMetadata = localizedPageMetadata(
  "/gallery",
  "gallery",
  "gallery.png",
);

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale, dict } = await requireLocale(params);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: dict.meta.gallery.title,
          description: dict.meta.gallery.description,
          url: `${SITE_URL}/${locale}/gallery`,
          inLanguage: locale,
          hasPart: ALGORITHMS.map((algorithm) => ({
            "@type": "VisualArtwork",
            name: dict.algorithms[algorithm.slug].title,
            url: `${SITE_URL}/${locale}/gallery/${algorithm.slug}`,
          })),
        }}
      />
      <header className="max-w-2xl space-y-3 pb-10">
        <p className="lab-label">{dict.nav.gallery}</p>
        <h1 className="font-serif text-4xl text-balance sm:text-6xl">{dict.gallery.title}</h1>
        <p className="text-lg text-pretty text-muted-foreground">{dict.gallery.lead}</p>
      </header>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {ALGORITHMS.map((algorithm) => (
          <ArtworkCard
            key={algorithm.slug}
            locale={locale}
            slug={algorithm.slug}
            dict={dict}
            headingLevel="h2"
          />
        ))}
      </div>
    </div>
  );
}
