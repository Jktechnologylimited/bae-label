import { SEO_PAGES } from "@/lib/seoPages";
import { Suspense } from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import ArtistsClient from "./ArtistsClient";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import PageHero from "@/components/sections/PageHero";
import LabelStrip from "@/components/sections/LabelStrip";
import { listArtists } from "@/lib/db/artists";
import { listReleases } from "@/lib/db/releases";

export const metadata: Metadata = pageMetadata({
  ...SEO_PAGES.artists,
  path: "/artists",
});

export default async function ArtistsPage() {
  const [artists, releases] = await Promise.all([listArtists(), listReleases()]);
  const releaseArtists = new Set(releases.map((release) => release.artist.trim().toLowerCase()));
  const artistsWithReleases = artists
    .filter((artist) => releaseArtists.has(artist.name.trim().toLowerCase()))
    .map((artist) => artist.id);
  return (
    <div className="bg-paper text-ink">
      <PageHero
        crumb="Artists"
        title="Artists"
        description="Meet the voices. Discover the talent. Different styles. One movement — across BigDripUniverse, AG20 and ElmayanaConcept."
        primaryCta="Explore Artists"
        primaryHref="#roster"
        tone="ink"
      />
      <Suspense fallback={<CardGridSkeleton />}>
        <ArtistsClient artists={artists} artistsWithReleases={artistsWithReleases} />
      </Suspense>
      <LabelStrip />
    </div>
  );
}
