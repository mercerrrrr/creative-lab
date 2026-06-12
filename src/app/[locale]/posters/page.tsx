import { Download } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { requireLocale } from "@/i18n/get-dictionary";
import { publicFileSize } from "@/lib/files";
import { formatBytes } from "@/lib/format";
import { localizedPageMetadata } from "@/lib/metadata";

const POSTERS = ["field-notes", "standing-waves", "built-with-claude"] as const;

export const generateMetadata = localizedPageMetadata(
  "/posters",
  "posters",
  "posters.png",
);

export default async function PostersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { dict } = await requireLocale(params);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <header className="max-w-2xl space-y-3 pb-10">
        <p className="lab-label">{dict.nav.posters}</p>
        <h1 className="font-serif text-4xl text-balance sm:text-6xl">{dict.posters.title}</h1>
        <p className="text-lg text-pretty text-muted-foreground">{dict.posters.lead}</p>
      </header>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {POSTERS.map((key, index) => {
          const entry = dict.posters.items[key];
          const downloads = [
            { ext: "png", label: dict.posters.downloadPng },
            { ext: "pdf", label: dict.posters.downloadPdf },
          ].map((d) => ({ ...d, size: publicFileSize(`posters/${key}.${d.ext}`) }));
          return (
            <article key={key} className="flex flex-col border border-border bg-card">
              <Image
                src={`/posters/${key}-thumb.png`}
                alt={entry.title}
                width={600}
                height={849}
                sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                priority={index === 0}
                className="w-full border-b border-border"
              />
              <div className="flex flex-1 flex-col gap-2 p-4">
                <p className="lab-label">{dict.posters.sizeNote}</p>
                <h2 className="font-serif text-2xl text-balance">{entry.title}</h2>
                <p className="flex-1 text-sm text-pretty text-muted-foreground">
                  {entry.description}
                </p>
                <div className="flex gap-2 pt-2">
                  {downloads.map((d) => (
                    <Button
                      key={d.ext}
                      variant="outline"
                      size="sm"
                      render={<a href={`/posters/${key}.${d.ext}`} download />}
                    >
                      <Download aria-hidden="true" />
                      {d.label}
                      {d.size !== null && (
                        <span className="font-mono text-xs text-muted-foreground">
                          {formatBytes(d.size)}
                        </span>
                      )}
                    </Button>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
