"use client";

import { useState } from "react";
import { LayoutGrid, MessageCircle, Shirt, PenTool, Crown, Users, ListMusic, CalendarHeart } from "lucide-react";
import PageHero from "@/components/sections/PageHero";
import Tabs from "@/components/ui/Tabs";
import SectionHeading from "@/components/ui/SectionHeading";
import Placeholder from "@/components/ui/Placeholder";
import NewsletterBand from "@/components/sections/NewsletterBand";
import BaeMark from "@/components/brand/BaeMark";
import { CULTURE_STORIES } from "@/lib/data";

const TABS = [
  { key: "all", label: "All Culture", icon: LayoutGrid },
  { key: "stories", label: "Stories", icon: MessageCircle },
  { key: "fashion", label: "Fashion", icon: Shirt },
  { key: "art", label: "Art & Design", icon: PenTool },
  { key: "lifestyle", label: "Lifestyle", icon: Crown },
  { key: "community", label: "Community", icon: Users },
  { key: "playlists", label: "Playlists", icon: ListMusic },
  { key: "experiences", label: "BAE Experiences", icon: CalendarHeart },
];

const HIGHLIGHTS = [
  { title: "Studio Diaries", tag: "Behind the Scenes", category: "stories", tone: "ink" as const },
  { title: "BAE Fit Check", tag: "Fashion", category: "fashion", tone: "gold" as const },
  { title: "Creative Process", tag: "Art & Design", category: "art", tone: "bigdripuniverse" as const },
  { title: "On The Road", tag: "Lifestyle", category: "lifestyle", tone: "ag20" as const },
  { title: "BAE Family", tag: "Community", category: "community", tone: "elmayanaconcept" as const },
  { title: "Live Moments", tag: "Experiences", category: "experiences", tone: "ink" as const },
];

export default function CultureClient({ initialCategory }: { initialCategory: string }) {
  const [tab, setTab] = useState(TABS.some((item) => item.key === initialCategory) ? initialCategory : "all");
  const category = TABS.find((item) => item.key === tab)?.label;
  const stories = CULTURE_STORIES.filter((story) => tab === "all" || tab === "stories" || story.tag === category);
  const highlights = HIGHLIGHTS.filter((highlight) => tab === "all" || highlight.category === tab);

  return (
    <div className="bg-paper text-ink">
      <PageHero
        crumb="BAE Culture"
        title="BAE Culture"
        description="More than music. It's a lifestyle. The stories, the people, the art and everything that shapes the movement."
        primaryCta="Explore Culture"
        primaryHref="#stories"
        tone="bigdripuniverse"
      />

      <section id="stories" className="mx-auto max-w-[1400px] scroll-mt-24 px-6 pt-8 lg:px-10">
        <Tabs items={TABS} active={tab} onChange={setTab} label="Culture categories" />
      </section>

      {stories.length > 0 && (
        <section className="mx-auto max-w-[1400px] px-6 py-12 lg:px-10">
          <SectionHeading eyebrow="Featured Stories" title="From the Movement" light />
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stories.map((story) => (
              <article key={story.id} id={story.id} className="border border-black/10 bg-white">
                <Placeholder tone="ink" aspect="aspect-[16/10]" />
                <div className="p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-onlight">{story.tag}</p>
                  <h3 className="mt-2 font-display text-base font-bold uppercase leading-snug tracking-tight text-ink">
                    {story.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-onlight">{story.excerpt}</p>
                  <p className="mt-4 text-[11px] text-muted-onlight">{story.date}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {highlights.length > 0 && (
        <section id="highlights" className="mx-auto max-w-[1400px] scroll-mt-24 px-6 py-12 lg:px-10">
          <SectionHeading title="Culture Highlights" light />
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {highlights.map((highlight) => (
              <div key={highlight.title}>
                <Placeholder tone={highlight.tone} aspect="aspect-square" />
                <p className="mt-2 text-xs font-semibold text-ink">{highlight.title}</p>
                <p className="text-[11px] text-muted-onlight">{highlight.tag}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {stories.length === 0 && highlights.length === 0 && (
        <div className="mx-auto max-w-[1400px] px-6 py-12 lg:px-10">
          <p className="text-sm text-muted-onlight">Nothing has been published in this category yet.</p>
        </div>
      )}

      <section className="bg-ink py-16">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-8 px-6 sm:flex-row lg:px-10">
          <blockquote className="max-w-xl font-display text-2xl font-black uppercase leading-tight tracking-tight text-paper sm:text-3xl">
            &ldquo;Culture isn&rsquo;t created. It&rsquo;s lived. We just capture it.&rdquo;
          </blockquote>
          <BaeMark size={110} className="shrink-0 text-paper" />
        </div>
      </section>

      <NewsletterBand title="Be the Movement" description="Get exclusive stories, drops and experiences straight to your inbox." />
    </div>
  );
}
