import { SEO_PAGES } from "@/lib/seoPages";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import CultureClient from "./CultureClient";

export const metadata: Metadata = pageMetadata({
  ...SEO_PAGES.culture,
  path: "/culture",
});

export default async function CulturePage({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const { category } = await searchParams;
  const initialCategory = typeof category === "string" ? category : "all";
  return <CultureClient key={initialCategory} initialCategory={initialCategory} />;
}
