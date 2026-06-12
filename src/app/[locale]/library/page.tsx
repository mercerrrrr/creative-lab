import {
  Download,
  FileSpreadsheet,
  FileText,
  Presentation,
  ScrollText,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { publicFileSize } from "@/lib/files";
import { formatBytes } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/library",
    title: dict.meta.library.title,
    description: dict.meta.library.description,
    ogImage: "library.png",
  });
}

const DOCUMENTS: {
  key: "catalog" | "manifesto" | "deck" | "palettes";
  file: string;
  format: string;
  icon: LucideIcon;
}[] = [
  {
    key: "catalog",
    file: "downloads/creative-lab-catalog.pdf",
    format: "PDF",
    icon: FileText,
  },
  {
    key: "manifesto",
    file: "downloads/creative-lab-manifesto.docx",
    format: "DOCX",
    icon: ScrollText,
  },
  {
    key: "deck",
    file: "downloads/creative-lab-deck.pptx",
    format: "PPTX",
    icon: Presentation,
  },
  {
    key: "palettes",
    file: "downloads/creative-lab-palettes.xlsx",
    format: "XLSX",
    icon: FileSpreadsheet,
  },
];

export default async function LibraryPage({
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
        <p className="lab-label">{dict.nav.library}</p>
        <h1 className="font-serif text-4xl text-balance sm:text-6xl">{dict.library.title}</h1>
        <p className="text-lg text-pretty text-muted-foreground">{dict.library.lead}</p>
      </header>

      <ul className="divide-y divide-border border-y border-border">
        {DOCUMENTS.map((doc) => {
          const entry = dict.library.items[doc.key];
          const size = publicFileSize(doc.file);
          const Icon = doc.icon;
          return (
            <li
              key={doc.key}
              className="grid items-center gap-4 py-6 sm:grid-cols-[auto_1fr_auto]"
            >
              <Icon aria-hidden="true" className="hidden size-8 text-accent sm:block" />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-2xl">{entry.title}</h2>
                  <Badge variant="outline" className="font-mono">
                    {doc.format}
                  </Badge>
                  {size !== null && (
                    <span className="font-mono text-xs text-muted-foreground">
                      {formatBytes(size)}
                    </span>
                  )}
                </div>
                <p className="max-w-2xl text-sm text-pretty text-muted-foreground">
                  {entry.description}
                </p>
              </div>
              <Button render={<a href={`/${doc.file}`} download />} variant="outline">
                <Download aria-hidden="true" />
                {dict.common.download}
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
