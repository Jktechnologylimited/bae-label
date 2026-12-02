import StreamingIcon, { STREAMING_COLORS } from "@/components/brand/StreamingIcon";
import { STREAMING_PLATFORMS } from "@/lib/streamingLinks";
import { StreamingLink } from "@/lib/types";
import clsx from "clsx";

/** Small row of platform icon links — for use on cards and compact spaces. */
export function StreamingIconRow({ links, className }: { links?: StreamingLink[]; className?: string }) {
  if (!links || links.length === 0) return null;
  return (
    <div className={clsx("flex flex-wrap items-center gap-1.5", className)}>
      {links.map((link) => (
        <a
          key={link.platform}
          href={link.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`${link.platform === "youtube" ? "Watch" : "Listen"} on ${STREAMING_PLATFORMS[link.platform].label}`}
          title={STREAMING_PLATFORMS[link.platform].label}
          className="flex size-8 items-center justify-center rounded-full bg-ink transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          style={{ color: STREAMING_COLORS[link.platform] }}
        >
          <StreamingIcon platform={link.platform} className="size-3.5" />
        </a>
      ))}
    </div>
  );
}

/** Full-width platform buttons with labels — for the featured release spotlight. */
export function StreamingButtonList({ links, className }: { links?: StreamingLink[]; className?: string }) {
  if (!links || links.length === 0) return null;
  return (
    <div className={clsx("flex flex-wrap gap-2", className)}>
      {links.map((link) => {
        const color = STREAMING_COLORS[link.platform];
        return (
          <a
            key={link.platform}
            href={link.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 border border-line px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-paper transition-colors hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <span style={{ color }}><StreamingIcon platform={link.platform} /></span>
            {link.platform === "youtube" ? "Watch on YouTube" : STREAMING_PLATFORMS[link.platform].label}
          </a>
        );
      })}
    </div>
  );
}
