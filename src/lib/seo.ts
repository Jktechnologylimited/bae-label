import type { Metadata } from "next";
import { SEO_PAGES, type SeoPage } from "./seoPages";

export const SITE_NAME = "BAE";
export const SITE_TAGLINE = "Three Labels. One Movement.";
export const OG_IMAGE = "/og.png";

export const DEFAULT_DESCRIPTION =
  "Discover BAE: BigDripUniverse, AG20 and ElmayanaConcept. Explore our artists, new music, live shows and tickets. Three labels. One movement.";

const OG_IMAGE_META = { url: OG_IMAGE, width: 1200, height: 630, alt: `${SITE_NAME} — ${SITE_TAGLINE}` };

/**
 * Per-page metadata.
 *
 * Without this, only the root layout declared Open Graph tags, so every shared
 * link — a release, a show, the FAQs — previewed with the homepage's title and
 * description. Each page now supplies its own, plus a canonical URL so the
 * same content isn't indexed under several addresses.
 */
export function pageMetadata({
  title,
  description,
  path,
  noIndex = false,
}: {
  title: string;
  description: string;
  /** Route path, e.g. "/events". Used for the canonical URL and og:url. */
  path: string;
  /** Keep out of search results (auth pages, private ticket views, ...). */
  noIndex?: boolean;
}): Metadata {
  const ogTitle = title === SITE_TAGLINE ? `${SITE_NAME} — ${SITE_TAGLINE}` : `${title} — ${SITE_NAME}`;

  const page = path.slice(1) as SeoPage;
  const image = Object.hasOwn(SEO_PAGES, page) ? `/social/${page}` : OG_IMAGE;
  const imageMeta = { ...OG_IMAGE_META, url: image, alt: ogTitle };

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: ogTitle,
      description,
      url: path,
      // Must be repeated here: a page's `openGraph` object does NOT inherit
      // missing keys from the root layout's, so omitting this drops og:locale
      // from every sub-page (it only showed on the homepage).
      locale: "en_NG",
      images: [imageMeta],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: [{ url: image, alt: ogTitle }],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
