import { SEO_PAGES } from "@/lib/seoPages";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import FaqsClient from "./FaqsClient";

export const metadata: Metadata = pageMetadata({
  ...SEO_PAGES.faqs,
  path: "/faqs",
});

export default function FaqsPage() {
  return <FaqsClient />;
}
