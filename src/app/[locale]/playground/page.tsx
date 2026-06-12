import { PlaygroundClient } from "@/components/playground/PlaygroundClient";
import { requireLocale } from "@/i18n/get-dictionary";
import { localizedPageMetadata } from "@/lib/metadata";

export const generateMetadata = localizedPageMetadata(
  "/playground",
  "playground",
  "playground.png",
);

export default async function PlaygroundPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { dict } = await requireLocale(params);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <header className="max-w-2xl space-y-3 pb-10">
        <p className="lab-label">{dict.nav.playground}</p>
        <h1 className="font-serif text-4xl text-balance sm:text-6xl">
          {dict.playground.title}
        </h1>
        <p className="text-lg text-pretty text-muted-foreground">{dict.playground.lead}</p>
      </header>
      <PlaygroundClient dict={dict} />
    </div>
  );
}
