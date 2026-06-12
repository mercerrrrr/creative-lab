import type { Metadata } from "next";
import { isLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/get-dictionary";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/**
 * generateMetadata factory for the common case: a static page whose
 * title/description live under dict.meta[metaKey].
 */
export function localizedPageMetadata(
  path: string,
  metaKey: keyof Dictionary["meta"],
  ogImage: string,
) {
  return async function generateMetadata({
    params,
  }: {
    params: Promise<{ locale: string }>;
  }): Promise<Metadata> {
    const { locale } = await params;
    if (!isLocale(locale)) return {};
    const dict = getDictionary(locale);
    return pageMetadata({
      locale,
      path,
      title: dict.meta[metaKey].title,
      description: dict.meta[metaKey].description,
      ogImage,
    });
  };
}

/**
 * Canonical + hreflang + OG/Twitter for one localized page.
 *
 * @param path page path without the locale prefix, e.g. "" or "/gallery"
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  ogImage,
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  /** file under public/og, e.g. "gallery.png" */
  ogImage: string;
}): Metadata {
  const canonical = `${SITE_URL}/${locale}${path}`;
  const languages = Object.fromEntries(
    locales.map((l) => [l, `${SITE_URL}/${l}${path}`]),
  );

  return {
    metadataBase: new URL(SITE_URL),
    // dictionary titles are already complete — bypass the layout template
    title: { absolute: title },
    description,
    alternates: {
      canonical,
      languages: { ...languages, "x-default": `${SITE_URL}/en${path}` },
    },
    openGraph: {
      type: "website",
      url: canonical,
      siteName: "Creative Lab",
      title,
      description,
      locale: locale === "ru" ? "ru_RU" : "en_US",
      alternateLocale: locale === "ru" ? ["en_US"] : ["ru_RU"],
      images: [{ url: `/og/${ogImage}`, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/og/${ogImage}`],
    },
  };
}
