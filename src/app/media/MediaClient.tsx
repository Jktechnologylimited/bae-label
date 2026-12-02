"use client";

import { useState } from "react";
import { Play, Mic, Film, LayoutGrid, Image as ImageIcon, Headphones, ListMusic, Clapperboard } from "lucide-react";
import PageHero from "@/components/sections/PageHero";
import Tabs from "@/components/ui/Tabs";
import SectionHeading from "@/components/ui/SectionHeading";
import Placeholder from "@/components/ui/Placeholder";
import NewsletterBand from "@/components/sections/NewsletterBand";
import ReleaseCard from "@/components/cards/ReleaseCard";
import MusicVideoCard from "@/components/cards/MusicVideoCard";
import type { Release } from "@/lib/types";

const TABS = [
  { key: "all", label: "All Media", icon: LayoutGrid },
  { key: "videos", label: "Videos", icon: Play },
  { key: "photos", label: "Photos", icon: ImageIcon },
  { key: "audio", label: "Audio", icon: Headphones },
  { key: "playlists", label: "Playlists", icon: ListMusic },
  { key: "podcasts", label: "Podcasts", icon: Mic },
  { key: "bts", label: "Behind the Scenes", icon: Clapperboard },
];

const PHOTO_ALBUMS = [
  { title: "BAE Live in Lagos", meta: "June 12, 2024 · 58 Photos", tone: "elmayanaconcept" as const },
  { title: "Studio Sessions", meta: "36 Photos", tone: "bigdripuniverse" as const },
  { title: "Behind the Scenes", meta: "42 Photos", tone: "ink" as const },
  { title: "Events", meta: "63 Photos", tone: "ag20" as const },
  { title: "Artist Portraits", meta: "28 Photos", tone: "gold" as const },
];

const PLAYLISTS = [
  { title: "BAE Essentials", by: "BAE", tracks: 24 },
  { title: "BigDripUniverse Hits", by: "BigDripUniverse", tracks: 18 },
  { title: "AG20 Top Picks", by: "AG20", tracks: 20 },
  { title: "ElmayanaConcept Vibes", by: "ElmayanaConcept", tracks: 16 },
  { title: "BAE Party Mix", by: "BAE", tracks: 30 },
  { title: "Chill With BAE", by: "BAE", tracks: 22 },
];

const PODCASTS = [
  { ep: "EP.12", title: "BAE Talks", desc: "Real conversations with real artists and creatives.", duration: "32:45" },
  { ep: "EP.08", title: "The Drip Report", desc: "News, updates and everything happening in the culture.", duration: "28:10" },
  { ep: "EP.15", title: "Studio Diaries", desc: "Stories from inside the studio with BAE.", duration: "35:22" },
  { ep: "EP.07", title: "The Movement", desc: "Exploring music, business and the BAE mindset.", duration: "29:18" },
];

export default function MediaClient({ audio, videos }: { audio: Release[]; videos: { release: Release; url: string }[] }) {
  const [tab, setTab] = useState("all");
  const show = (key: string) => tab === "all" || tab === key;

  return (
    <div className="bg-paper text-ink">
      <PageHero
        crumb="Media"
        title="Media"
        description="Watch. Listen. See the movement come to life through our visuals, sounds and stories."
        primaryCta="Explore Media"
        primaryHref="#library"
        secondaryCta="Submit Content"
        secondaryHref="/contact"
        tone="elmayanaconcept"
      />

      <section id="library" className="mx-auto max-w-[1400px] scroll-mt-24 px-6 pt-8 lg:px-10">
        <Tabs items={TABS} active={tab} onChange={setTab} label="Media categories" />
      </section>

      {show("videos") && (
        <section id="videos" className="mx-auto max-w-[1400px] scroll-mt-24 px-6 py-12 lg:px-10">
          <SectionHeading title="Videos" light />
          {videos.length > 0 ? (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {videos.map(({ release, url }) => <MusicVideoCard key={release.id} release={release} url={url} />)}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-onlight">No music videos are available yet.</p>
          )}
        </section>
      )}

      {show("audio") && (
        <section className="mx-auto max-w-[1400px] px-6 py-12 lg:px-10">
          <SectionHeading title="Audio" light action="Browse Releases" actionHref="/releases" />
          {audio.length > 0 ? (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {audio.map((release) => <ReleaseCard key={release.id} release={release} light />)}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-onlight">No releases have streaming links yet.</p>
          )}
        </section>
      )}

      {show("photos") && (
        <section className="mx-auto max-w-[1400px] px-6 py-12 lg:px-10">
          <SectionHeading eyebrow="Photo Gallery" title="Captured Moments" light />
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-5">
            {PHOTO_ALBUMS.map((a, i) => (
              <div key={a.title} className={i === 0 ? "relative col-span-2 sm:col-span-2" : "relative"}>
                <Placeholder tone={a.tone} aspect={i === 0 ? "aspect-[8/5]" : "aspect-square"} />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                  <p className="text-xs font-semibold text-white">{a.title}</p>
                  <p className="text-[10px] text-white/70">{a.meta}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {show("playlists") && (
        <section className="mx-auto max-w-[1400px] px-6 py-12 lg:px-10">
          <SectionHeading title="Playlists" light />
          <p className="mt-3 text-sm text-muted-onlight">Playlist links are unavailable.</p>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {PLAYLISTS.map((p) => (
              <div key={p.title}>
                <div className="relative">
                  <Placeholder tone="ink" aspect="aspect-square" pattern="grid" />
                  <span className="absolute bottom-2 left-2 bg-black/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    {p.tracks} tracks
                  </span>
                </div>
                <p className="mt-2 truncate text-xs font-semibold text-ink">{p.title}</p>
                <p className="truncate text-[11px] text-muted-onlight">{p.by}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {show("podcasts") && (
        <section className="mx-auto max-w-[1400px] px-6 py-12 lg:px-10">
          <SectionHeading title="Podcasts & Audio Shows" light />
          <p className="mt-3 text-sm text-muted-onlight">Episode links are unavailable.</p>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PODCASTS.map((p) => (
              <div key={p.title} className="flex gap-4 border border-black/10 bg-white p-4">
                <div className="relative size-16 shrink-0">
                  <Placeholder tone="ink" aspect="aspect-square" icon={Mic} />
                  <span className="absolute -top-2 -left-2 bg-gold px-1.5 py-0.5 text-[9px] font-bold text-gold-ink">{p.ep}</span>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{p.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-onlight">{p.desc}</p>
                  <p className="mt-2 text-[11px] text-muted-onlight">{p.duration}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {show("bts") && (
        <section className="mx-auto max-w-[1400px] px-6 py-12 lg:px-10">
          <div className="border border-black/10 bg-paper-soft p-8">
            <div className="flex items-center gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center border border-black/15">
                <Film className="size-5" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold uppercase tracking-tight">Behind the Movement</h2>
                <p className="mt-0.5 max-w-md text-sm text-muted-onlight">No behind-the-scenes videos are available yet.</p>
              </div>
            </div>
          </div>
        </section>
      )}

      <NewsletterBand title="Stay Connected" description="Get the latest videos, photos, drops and updates straight to your inbox." />
    </div>
  );
}
