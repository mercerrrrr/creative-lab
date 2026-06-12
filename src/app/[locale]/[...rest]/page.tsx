import { notFound } from "next/navigation";

// Catch-all for unknown paths inside a valid locale: routes them to the
// styled [locale]/not-found.tsx instead of Next's bare default 404 page.
export const dynamicParams = true;

export default function CatchAllPage(): never {
  notFound();
}
