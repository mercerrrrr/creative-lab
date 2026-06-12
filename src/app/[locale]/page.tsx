import Link from "next/link";
import { Button } from "@/components/ui/button";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { notFound } from "next/navigation";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale as Locale);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <section className="grid min-h-[70svh] content-center gap-6 py-16">
        <p className="lab-label">{dict.home.overline}</p>
        <h1 className="max-w-3xl font-serif text-5xl leading-tight sm:text-7xl">
          {dict.home.titleA}
          <br />
          <span className="text-accent">{dict.home.titleB}</span>
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">{dict.home.lead}</p>
        <div className="flex flex-wrap gap-3">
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
      </section>
    </div>
  );
}
