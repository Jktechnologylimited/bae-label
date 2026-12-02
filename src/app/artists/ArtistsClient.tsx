"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import Select from "@/components/ui/Select";
import ArtistCard from "@/components/cards/ArtistCard";
import { LABELS } from "@/lib/data";
import { Artist } from "@/lib/types";

const PAGE_SIZE = 8;

export default function ArtistsClient({ artists: ARTISTS, artistsWithReleases }: { artists: Artist[]; artistsWithReleases: string[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedLabel = searchParams.get("label");
  const label = LABELS.find((item) => item.slug === requestedLabel)?.slug ?? "all";
  const search = searchParams.get("q")?.trim().slice(0, 120) ?? "";

  const [previousFilters, setPreviousFilters] = useState({ label, search });
  const [genre, setGenre] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  if (label !== previousFilters.label || search !== previousFilters.search) {
    setPreviousFilters({ label, search });
    setPage(1);
  }

  function updateFilter(kind: "label" | "genre" | "status" | "sort", value: string) {
    setPage(1);
    if (kind === "label") {
      const params = new URLSearchParams(searchParams.toString());
      if (value === "all") params.delete("label");
      else params.set("label", value);
      router.replace(params.size ? `/artists?${params}` : "/artists", { scroll: false });
    }
    if (kind === "genre") setGenre(value);
    if (kind === "status") setStatus(value);
    if (kind === "sort") setSort(value);
  }

  const genres = useMemo(() => Array.from(new Set(ARTISTS.map((a) => a.genre))), [ARTISTS]);

  const filtered = useMemo(() => {
    let list = ARTISTS.filter((a) => (label === "all" ? true : a.label === label));
    const query = search.toLowerCase();
    if (query) list = list.filter((a) => a.name.toLowerCase().includes(query));
    if (genre !== "all") list = list.filter((a) => a.genre === genre);
    if (status !== "all") list = list.filter((a) => a.status === status);
    if (sort === "az") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "newest") list = [...list].sort((a, b) => (a.status === "new" ? -1 : 1) - (b.status === "new" ? -1 : 1));
    return list;
  }, [ARTISTS, label, genre, status, sort, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <section id="roster" className="mx-auto max-w-[1400px] scroll-mt-24 px-6 pb-16 pt-8 lg:px-10">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Select
            label="Label"
            value={label}
            onChange={(v) => updateFilter("label", v)}
            options={[{ label: "All Labels", value: "all" }, ...LABELS.map((l) => ({ label: l.name, value: l.slug }))]}
          />
          <Select
            label="Genre"
            value={genre}
            onChange={(v) => updateFilter("genre", v)}
            options={[{ label: "All Genres", value: "all" }, ...genres.map((g) => ({ label: g, value: g }))]}
          />
          <Select
            label="Status"
            value={status}
            onChange={(v) => updateFilter("status", v)}
            options={[
              { label: "All Status", value: "all" },
              { label: "Active", value: "active" },
              { label: "New", value: "new" },
            ]}
          />
          <Select
            label="Sort by"
            value={sort}
            onChange={(v) => updateFilter("sort", v)}
            options={[
              { label: "Newest First", value: "newest" },
              { label: "A–Z", value: "az" },
            ]}
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-onlight">
          <p className="font-semibold uppercase tracking-[0.08em]">
            Showing {visible.length} of {filtered.length} artists{search && <> for &ldquo;{search}&rdquo;</>}
          </p>
          {search && <Link href="/artists#roster" className="font-semibold text-ink underline underline-offset-2">Clear search</Link>}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((artist, i) => (
            <motion.div
              key={artist.id}
              id={artist.id}
              className="scroll-mt-28"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35, delay: (i % PAGE_SIZE) * 0.04 }}
            >
              <ArtistCard artist={artist} hasReleases={artistsWithReleases.includes(artist.id)} light />
            </motion.div>
          ))}
        </div>

        {visible.length === 0 && (
          <p className="mt-10 border border-dashed border-black/15 py-16 text-center text-sm text-muted-onlight">
            No artists match your search or filters.
          </p>
        )}

        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                aria-current={page === i + 1 ? "page" : undefined}
                className={
                  page === i + 1
                    ? "flex size-9 items-center justify-center bg-ink text-sm font-semibold text-paper"
                    : "flex size-9 items-center justify-center border border-black/15 text-sm font-semibold text-ink hover:border-ink"
                }
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
