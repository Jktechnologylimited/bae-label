import { SEO_PAGES } from "@/lib/seoPages";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import MediaClient from "./MediaClient";

export const metadata: Metadata = pageMetadata({
  ...SEO_PAGES.media,
  path: "/media",
});

export default function MediaPage() {
  return <MediaClient />;
}
