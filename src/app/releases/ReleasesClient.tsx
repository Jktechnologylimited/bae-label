"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import PageHero from "@/components/sections/PageHero";
import Select from "@/components/ui/Select";
import Tabs from "@/components/ui/Tabs";
import ReleaseCard from "@/components/cards/ReleaseCard";
import MusicVideoCard from "@/components/cards/MusicVideoCard";
import { StreamingButtonList } from "@/components/cards/StreamingLinks";
import LabelStrip from "@/components/sections/LabelStrip";
import Eyebrow from "@/components/ui/Eyebrow";
import Button from "@/components/ui/Button";
import Placeholder from "@/components/ui/Placeholder";
import SectionHeading from "@/components/ui/SectionHeading";
import { LABELS } from "@/lib/data";
import { Release } from "@/lib/types";
import { LABEL_CLASSES, LABEL_SHORT } from "@/lib/labelStyle";
import { getReleaseVideos, getStreamingLinks } from "@/lib/streamingLinks";

const INCREMENT = 8;

const TYPE_TABS = [
  { key: "all", label: "All Releases" },
  { key: "Album", label: "Albums" },
  { key: "EP", label: "EPs" },
  { key: "Single", label: "Singles" },
];

export default function ReleasesClient({ releases: RELEASES, search, artist }: { releases: Release[]; search: string; artist: string }) {
  const [type, setType] = useState("all");
  const [label, setLabel] = useState("all");
  const [sort, setSort] = useState("latest");
  const [visibleCount, setVisibleCount] = useState(INCREMENT);

  const filtered = useMemo(() => {
    let list = RELEASES.filter((r) => (type === "all" ? true : r.type === type));
    if (label !== "all") list = list.filter((r) => r.label === label);
    const query = search.toLowerCase();
    if (query) list = list.filter((r) => `${r.title} ${r.artist}`.toLowerCase().includes(query));
    if (artist) list = list.filter((r) => r.artist.trim().toLowerCase() === artist.toLowerCase());
    return list.sort((a, b) => (sort === "latest" ? b.year - a.year : a.year - b.year));
  }, [RELEASES, type, label, sort, search, artist]);

  const latest = useMemo(() => [...RELEASES].sort((a, b) => b.year - a.year), [RELEASES]);
  const featured = latest.find((release) => getStreamingLinks(release.streamingLinks).length > 0) ?? latest[0];
  const featuredCls = featured ? LABEL_CLASSES[featured.label] : null;
  const featuredLinks = getStreamingLinks(featured?.streamingLinks);
  const featuredTrackCount = featured?.trackCount ?? featured?.tracks.length ?? 0;
  const browsingCatalog = !search && !artist;
  const videos = useMemo(() => getReleaseVideos(RELEASES).slice(0, 5), [RELEASES]);

  return (
    <div className="bg-paper text-ink">
      <PageHero
        crumb="Releases"
        title="Releases"
        description="All the music. All the vibes. Explore our latest drops from across the BAE movement."
        primaryCta="Browse Releases"
        primaryHref="#catalog"
        showPlaceholder={false}
      />

      <section id="catalog" className="mx-auto max-w-[1400px] scroll-mt-24 px-6 pb-16 pt-6 lg:px-10">
        <Tabs
          items={TYPE_TABS}
          active={type}
          onChange={(k) => {
            setType(k);
            setVisibleCount(INCREMENT);
          }}
        />

        <div className="mt-5 grid grid-cols-2 gap-3 sm:w-80 sm:grid-cols-2">
          <Select
            label="Label"
            value={label}
            onChange={(v) => {
              setLabel(v);
              setVisibleCount(INCREMENT);
            }}
            options={[{ label: "All Labels", value: "all" }, ...LABELS.map((l) => ({ label: l.name, value: l.slug }))]}
          />
          <Select
            label="Sort"
            value={sort}
            onChange={setSort}
            options={[
              { label: "Latest", value: "latest" },
              { label: "Oldest", value: "oldest" },
            ]}
          />
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-onlight">
          <p className="font-semibold uppercase tracking-[0.18em]">
            {search ? <>Results for &ldquo;{search}&rdquo;</> : artist ? `Releases by ${artist}` : "Releases"}
          </p>
          {!browsingCatalog && <Link href="/releases#catalog" className="font-semibold text-ink underline underline-offset-2">{search ? "Clear search" : "All releases"}</Link>}
        </div>
        {filtered.length === 0 && (
          <p className="mt-4 text-sm text-muted-onlight">
            {RELEASES.length === 0 ? "No releases have been published yet." : "No releases match your search or filters."}
          </p>
        )}
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {filtered.slice(0, visibleCount).map((r, i) => (
            <motion.div
              key={r.id}
              id={r.id}
              className="min-w-0 scroll-mt-28"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.3, delay: (i % INCREMENT) * 0.04 }}
            >
              <ReleaseCard release={r} light />
            </motion.div>
          ))}
        </div>

        {visibleCount < filtered.length && (
          <div className="mt-8 flex justify-center">
            <Button variant="outline-light" icon="none" onClick={() => setVisibleCount((v) => v + INCREMENT)}>
              Load More
            </Button>
          </div>
        )}
      </section>

      {/* Featured release spotlight */}
      {browsingCatalog && featured && (
      <section className="bg-ink py-6">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-8 border border-line bg-ink-soft p-6 sm:p-8 lg:grid-cols-[280px_1fr]">
            <div className="relative aspect-square w-full overflow-hidden">
              <Placeholder tone={featured.label} aspect="aspect-auto h-full" pattern="grid" imageUrl={featured.imageUrl} />
            </div>
            <div>
              <Eyebrow>Featured Release</Eyebrow>
              <h3 className="mt-2 font-display text-3xl font-black uppercase tracking-tight text-paper sm:text-4xl">
                {featured.title}
              </h3>
              <p className="mt-1 text-sm text-muted">{featured.artist}</p>
              <div className="mt-3 flex items-center gap-3 text-xs text-muted">
                <span className={`px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white ${featuredCls?.bg}`}>
                  {LABEL_SHORT[featured.label]}
                </span>
                <span>{featuredTrackCount > 0 && <>{featuredTrackCount} {featuredTrackCount === 1 ? "Track" : "Tracks"} · </>}{featured.year}</span>
              </div>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">{featured.blurb}</p>
              {featuredLinks.length > 0 ? (
                <StreamingButtonList links={featuredLinks} className="mt-5" />
              ) : (
                <p className="mt-5 text-sm text-muted">Streaming links unavailable</p>
              )}

              {featured.tracks.length > 0 && <div className="mt-8 divide-y divide-line-soft border-t border-line-soft">
                {featured.tracks.map((track, i) => (
                  <div key={`${track.title}-${i}`} className="flex items-center justify-between gap-4 py-2.5">
                    <div className="flex items-center gap-3 text-sm text-paper/90">
                      <span className="w-5 text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                      {track.title}
                    </div>
                    <span className="text-xs text-muted">{track.duration}</span>
                  </div>
                ))}
              </div>}
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Latest music videos */}
      {browsingCatalog && videos.length > 0 && (
        <section className="mx-auto max-w-[1400px] px-6 py-16 lg:px-10">
          <SectionHeading eyebrow="Latest Music Videos" title="Watch Now" light action="View All Videos" actionHref="/media#videos" />
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {videos.map(({ release, url }) => <MusicVideoCard key={release.id} release={release} url={url} />)}
          </div>
        </section>
      )}

      <LabelStrip />
    </div>
  );
}
