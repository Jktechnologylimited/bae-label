import { SEO_PAGES } from "@/lib/seoPages";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import ReleasesClient from "./ReleasesClient";
import { listReleases } from "@/lib/db/releases";

export const metadata: Metadata = pageMetadata({
  ...SEO_PAGES.releases,
  path: "/releases",
});

export default async function ReleasesPage() {
  const releases = await listReleases();
  return <ReleasesClient releases={releases} />;
}
