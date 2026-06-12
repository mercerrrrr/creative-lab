import { notFound } from "next/navigation";
import { ALGORITHMS } from "@/art/registry";
import { ArtworkCard } from "@/components/art/ArtworkCard";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <header className="max-w-2xl space-y-3 pb-10">
        <p className="lab-label">{dict.nav.gallery}</p>
        <h1 className="font-serif text-4xl sm:text-6xl">{dict.gallery.title}</h1>
        <p className="text-lg text-muted-foreground">{dict.gallery.lead}</p>
      </header>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {ALGORITHMS.map((algorithm) => (
          <ArtworkCard
            key={algorithm.slug}
            locale={locale}
            slug={algorithm.slug}
            dict={dict}
          />
        ))}
      </div>
    </div>
  );
}
