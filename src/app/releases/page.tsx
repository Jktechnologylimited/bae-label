import { SEO_PAGES } from "@/lib/seoPages";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import ReleasesClient from "./ReleasesClient";
import { listReleases } from "@/lib/db/releases";

export const metadata: Metadata = pageMetadata({
  ...SEO_PAGES.releases,
  path: "/releases",
});

export default async function ReleasesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; artist?: string | string[] }>;
}) {
  const [releases, { q, artist }] = await Promise.all([listReleases(), searchParams]);
  const search = typeof q === "string" ? q.trim().slice(0, 120) : "";
  const artistName = typeof artist === "string" ? artist.trim().slice(0, 200) : "";
  return <ReleasesClient key={JSON.stringify([search, artistName])} releases={releases} search={search} artist={artistName} />;
}
