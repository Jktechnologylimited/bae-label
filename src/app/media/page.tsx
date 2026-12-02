import { SEO_PAGES } from "@/lib/seoPages";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import MediaClient from "./MediaClient";
import { listReleases } from "@/lib/db/releases";
import { getReleaseVideos, getStreamingLinks } from "@/lib/streamingLinks";

export const metadata: Metadata = pageMetadata({
  ...SEO_PAGES.media,
  path: "/media",
});

export default async function MediaPage() {
  const releases = await listReleases();
  const audio = releases
    .map((release) => ({
      ...release,
      streamingLinks: getStreamingLinks(release.streamingLinks).filter((link) => link.platform !== "youtube"),
    }))
    .filter((release) => release.streamingLinks.length > 0)
    .sort((a, b) => b.year - a.year);
  return <MediaClient audio={audio} videos={getReleaseVideos(releases)} />;
}
