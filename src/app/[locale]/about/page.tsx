import type { Metadata } from "next";
import { Lora, Poppins } from "next/font/google";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata } from "@/lib/metadata";
import { THEMES } from "@/themes/manifest";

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
    path: "/about",
    title: dict.meta.about.title,
    description: dict.meta.about.description,
    ogImage: "about.png",
  });
}

const poppins = Poppins({ weight: ["500", "600"], subsets: ["latin"] });
const lora = Lora({ subsets: ["latin", "cyrillic"] });

/* Anthropic brand palette — intentionally fixed, independent of the theme. */
const BRAND = {
  dark: "#141413",
  light: "#faf9f5",
  midGray: "#b0aea5",
  lightGray: "#e8e6dc",
  orange: "#d97757",
  blue: "#6a9bcc",
  green: "#788c5d",
};

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  const sections = [
    { title: dict.about.typographyTitle, text: dict.about.typographyText },
    { title: dict.about.themesTitle, text: dict.about.themesText },
    { title: dict.about.engineTitle, text: dict.about.engineText },
    { title: dict.about.stackTitle, text: dict.about.stackText },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <header className="max-w-2xl space-y-3 pb-12">
        <p className="lab-label">{dict.nav.about}</p>
        <h1 className="font-serif text-4xl text-balance sm:text-6xl">{dict.about.title}</h1>
        <p className="text-lg text-pretty text-muted-foreground">{dict.about.lead}</p>
      </header>

      <div className="grid gap-x-12 gap-y-10 pb-16 md:grid-cols-2">
        {sections.map((section, index) => (
          <section key={section.title} className="space-y-3">
            <p className="lab-label">
              {String(index + 1).padStart(2, "0")} — {section.title}
            </p>
            <p className="leading-relaxed text-pretty">{section.text}</p>
          </section>
        ))}
      </div>

      {/* Ink sets: each row is scoped to its theme via data-theme */}
      <section className="space-y-4 pb-16">
        <h2 className="lab-label">{dict.about.themesTitle}</h2>
        <ul className="divide-y divide-border border-y border-border">
          {THEMES.map((theme) => (
            <li
              key={theme}
              className="flex items-center justify-between gap-4 py-3"
            >
              <span className="w-28 font-mono text-sm capitalize">{theme}</span>
              <span
                data-theme={theme}
                className="flex h-8 flex-1 overflow-hidden rounded-sm border border-border"
                aria-hidden="true"
              >
                <span className="h-full flex-2" style={{ background: "var(--canvas-bg)" }} />
                {[1, 2, 3, 4, 5].map((i) => (
                  <span
                    key={i}
                    className="h-full flex-1"
                    style={{ background: `var(--art-${i})` }}
                  />
                ))}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Built with Claude — set in Anthropic's own brand, on purpose */}
      <section
        className="rounded-lg p-8 sm:p-12"
        style={{ background: BRAND.dark, color: BRAND.light }}
      >
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div className="max-w-xl space-y-4">
            <p
              className={`${poppins.className} text-sm tracking-[0.18em] uppercase`}
              style={{ color: BRAND.midGray }}
            >
              Anthropic
            </p>
            <h2
              className={`${poppins.className} text-3xl font-semibold text-balance sm:text-4xl`}
            >
              {dict.about.claudeTitle}
            </h2>
            <p className={`${lora.className} text-lg leading-relaxed text-pretty`}>
              {dict.about.claudeText}
            </p>
            <a
              href="https://www.anthropic.com/claude"
              target="_blank"
              rel="noreferrer"
              className={`${poppins.className} inline-block rounded-md px-4 py-2 text-sm font-medium transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2`}
              style={{ background: BRAND.orange, color: BRAND.dark, outlineColor: BRAND.orange }}
            >
              {dict.about.claudeLink} ↗
            </a>
          </div>
          <div aria-hidden="true" className="flex gap-2 pt-2">
            {[BRAND.orange, BRAND.blue, BRAND.green].map((color) => (
              <span
                key={color}
                className="size-10 rounded-full sm:size-14"
                style={{ background: color }}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
