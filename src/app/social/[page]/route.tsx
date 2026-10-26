import { ImageResponse } from "next/og";
import { SEO_PAGES, type SeoPage } from "@/lib/seoPages";

// Only public, editorially defined content can appear in these previews.
export async function GET(_request: Request, { params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  if (!Object.hasOwn(SEO_PAGES, page)) return new Response("Not found", { status: 404 });
  const copy = SEO_PAGES[page as SeoPage];

  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: "#0b0b0b", color: "#faf9f6", padding: "64px 76px", position: "relative" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 72, fontWeight: 700, letterSpacing: -4 }}>BAE</span>
        <span style={{ fontSize: 20, color: "#f2c500", letterSpacing: 3 }}>THREE LABELS. ONE MOVEMENT.</span>
      </div>
      <div style={{ display: "flex", marginTop: 48, fontSize: 22, color: "#f2c500", textTransform: "uppercase", letterSpacing: 4 }}>{copy.title}</div>
      <div style={{ display: "flex", marginTop: 20, maxWidth: 1000, fontSize: 70, lineHeight: 1.08, fontWeight: 700, letterSpacing: -2 }}>{copy.headline}</div>
      <div style={{ display: "flex", position: "absolute", bottom: 58, left: 76, right: 76, borderTop: "4px solid #f2c500", paddingTop: 24, fontSize: 21, color: "#aaa" }}>BigDripUniverse · AG20 · ElmayanaConcept</div>
    </div>,
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } },
  );
}
