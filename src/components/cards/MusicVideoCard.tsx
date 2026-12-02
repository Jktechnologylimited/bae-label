import { Play } from "lucide-react";
import Placeholder from "@/components/ui/Placeholder";
import type { Release } from "@/lib/types";

export default function MusicVideoCard({ release, url }: { release: Release; url: string }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
      <div className="relative overflow-hidden">
        <Placeholder tone={release.label} aspect="aspect-video" imageUrl={release.imageUrl} />
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
          <span className="flex size-9 items-center justify-center rounded-full bg-white/90 text-ink transition-transform group-hover:scale-110">
            <Play className="size-3.5 translate-x-[1px] fill-current" />
          </span>
        </span>
      </div>
      <p className="mt-2 text-sm font-semibold text-ink group-hover:underline">{release.title}</p>
      <p className="text-xs text-muted-onlight">{release.artist}</p>
      <p className="mt-1 text-xs text-muted-onlight">Watch on YouTube</p>
    </a>
  );
}
