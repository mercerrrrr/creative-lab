import type { MetadataRoute } from "next";
import { ALGORITHMS } from "@/art/registry";
import { locales } from "@/i18n/config";
import { SITE_URL } from "@/lib/metadata";

const PATHS = [
  "",
  "/gallery",
  ...ALGORITHMS.map((algorithm) => `/gallery/${algorithm.slug}`),
  "/playground",
  "/posters",
  "/library",
  "/about",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.flatMap((path) =>
    locales.map((locale) => ({
      url: `${SITE_URL}/${locale}${path}`,
      alternates: {
        languages: Object.fromEntries(
          locales.map((l) => [l, `${SITE_URL}/${l}${path}`]),
        ),
      },
    })),
  );
}
