import { SEO_PAGES } from "@/lib/seoPages";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import CultureClient from "./CultureClient";

export const metadata: Metadata = pageMetadata({
  ...SEO_PAGES.culture,
  path: "/culture",
});

export default function CulturePage() {
  return <CultureClient />;
}
