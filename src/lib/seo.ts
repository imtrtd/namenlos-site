import { SITE } from "@/lib/site";

/**
 * Per-page <title>, description and canonical URL. Child route meta overrides the
 * root defaults (TanStack dedupes title / meta by name). Open Graph tags are left
 * to the root and the PWA middleware, which rewrites them site-wide anyway.
 */
export function pageHead(path: string, title: string, description: string, opts?: { noindex?: boolean }) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      ...(opts?.noindex ? [{ name: "robots", content: "noindex" }] : []),
    ],
    links: [{ rel: "canonical", href: `${SITE.url}${path === "/" ? "" : path}` }],
  };
}

/** schema.org TattooParlor for Google's business card. City only: no street address is published. */
export const BUSINESS_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "TattooParlor",
  name: "NAMENLOS Tattoo",
  url: SITE.url,
  image: `${SITE.url}/og.jpg?v=3`,
  description:
    "Custom tattoo by Viktoriia: fine line, lettering and graphic. Nuremberg (Germany) and Kyiv (Ukraine).",
  founder: { "@type": "Person", name: SITE.artist },
  address: { "@type": "PostalAddress", addressLocality: "Nürnberg", addressCountry: "DE" },
  areaServed: ["Nürnberg", "Kyiv"],
  priceRange: `from ${SITE.minPrice}`,
  sameAs: [SITE.ig, SITE.tg],
});
