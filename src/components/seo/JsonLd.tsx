/**
 * Renders one JSON-LD block. Data must mirror visible page content.
 * `<` is escaped so no string value can ever close the script tag early,
 * even though all data comes from our own dictionaries.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
  );
}
