import { notFound } from "next/navigation";
import { PlaygroundClient } from "@/components/playground/PlaygroundClient";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function PlaygroundPage({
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
        <p className="lab-label">{dict.nav.playground}</p>
        <h1 className="font-serif text-4xl sm:text-6xl">
          {dict.playground.title}
        </h1>
        <p className="text-lg text-muted-foreground">{dict.playground.lead}</p>
      </header>
      <PlaygroundClient dict={dict} />
    </div>
  );
}
