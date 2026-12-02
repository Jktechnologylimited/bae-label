import type { Release, StreamingLink, StreamingPlatform } from "./types";

const youtubeVideoId = /^[\w-]{11}$/;

function isYouTubeVideo(url: URL) {
  return (url.pathname === "/watch" && youtubeVideoId.test(url.searchParams.get("v") ?? "")) ||
    /^\/(shorts|live)\/[\w-]{11}\/?$/.test(url.pathname);
}

export const STREAMING_PLATFORMS = {
  spotify: {
    label: "Spotify",
    example: "https://open.spotify.com/track/…",
    matches: ({ hostname, pathname }: URL) =>
      (hostname === "open.spotify.com" && /^\/(?:intl-[\w-]+\/)?(?:track|album)\/[A-Za-z0-9]{22}\/?$/.test(pathname)) ||
      (hostname === "spotify.link" && /^\/[\w-]+\/?$/.test(pathname)),
  },
  appleMusic: {
    label: "Apple Music",
    example: "https://music.apple.com/ng/album/…",
    matches: ({ hostname, pathname }: URL) =>
      ["music.apple.com", "itunes.apple.com"].includes(hostname) &&
      /^\/(?:[a-z]{2}\/)?(?:album|song)\/(?:[^/]+\/)?(?:id)?\d+\/?$/.test(pathname),
  },
  youtubeMusic: {
    label: "YouTube Music",
    example: "https://music.youtube.com/watch?v=…",
    matches: (url: URL) =>
      url.hostname === "music.youtube.com" &&
      ((url.pathname === "/watch" && youtubeVideoId.test(url.searchParams.get("v") ?? "")) ||
        (url.pathname === "/playlist" && /^[\w-]+$/.test(url.searchParams.get("list") ?? ""))),
  },
  youtube: {
    label: "YouTube",
    example: "https://www.youtube.com/watch?v=…",
    matches: (url: URL) =>
      (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname) && isYouTubeVideo(url)) ||
      (url.hostname === "youtu.be" && /^\/[\w-]{11}\/?$/.test(url.pathname)),
  },
  audiomack: {
    label: "Audiomack",
    example: "https://audiomack.com/artist/song/…",
    matches: ({ hostname, pathname }: URL) =>
      ["audiomack.com", "www.audiomack.com"].includes(hostname) && /^\/[^/]+\/(?:song|album)\/[^/]+\/?$/.test(pathname),
  },
  boomplay: {
    label: "Boomplay",
    example: "https://www.boomplay.com/songs/…",
    matches: ({ hostname, pathname }: URL) =>
      ["boomplay.com", "www.boomplay.com", "m.boomplay.com"].includes(hostname) && /^\/(?:songs|albums)\/\d+\/?$/.test(pathname),
  },
  soundcloud: {
    label: "SoundCloud",
    example: "https://soundcloud.com/artist/track",
    matches: ({ hostname, pathname }: URL) =>
      (["soundcloud.com", "www.soundcloud.com", "m.soundcloud.com"].includes(hostname) &&
        !/^\/(?:discover|search|you|pages|charts)\//.test(pathname) &&
        /^\/[^/]+\/(?:sets\/)?[^/]+(?:\/s-[\w-]+)?\/?$/.test(pathname) &&
        !/\/(?:tracks|albums|sets|reposts|likes|following|followers)\/?$/.test(pathname)) ||
      (hostname === "on.soundcloud.com" && /^\/[\w-]+\/?$/.test(pathname)),
  },
} satisfies Record<StreamingPlatform, { label: string; example: string; matches: (url: URL) => boolean }>;

export const streamingPlatforms = Object.keys(STREAMING_PLATFORMS) as StreamingPlatform[];

function isStreamingPlatform(platform: unknown): platform is StreamingPlatform {
  return typeof platform === "string" && Object.hasOwn(STREAMING_PLATFORMS, platform);
}

export function normalizeStreamingUrl(platform: StreamingPlatform, value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 2_000 || /[\s\\]/.test(trimmed)) return undefined;

  try {
    const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed.replace(/^\/\//, "")}`);
    if (url.username || url.password || url.port || !STREAMING_PLATFORMS[platform].matches(url)) return undefined;
    url.protocol = "https:";
    return url.href;
  } catch {
    return undefined;
  }
}

export function readStreamingLink(value: unknown): StreamingLink | undefined {
  if (!value || typeof value !== "object" || !("platform" in value) || !("url" in value)) return undefined;
  if (!isStreamingPlatform(value.platform) || typeof value.url !== "string") return undefined;

  // Older editors accepted regular YouTube video URLs under YouTube Music.
  const isLegacyVideo = value.platform === "youtubeMusic" && normalizeStreamingUrl("youtube", value.url);
  return { platform: isLegacyVideo ? "youtube" : value.platform, url: value.url };
}

export function getStreamingLinks(value: unknown): StreamingLink[] {
  if (!Array.isArray(value)) return [];

  const links = new Map<StreamingPlatform, StreamingLink>();
  for (const item of value) {
    const link = readStreamingLink(item);
    if (!link || links.has(link.platform)) continue;
    const url = normalizeStreamingUrl(link.platform, link.url);
    if (url) links.set(link.platform, { platform: link.platform, url });
  }
  return [...links.values()];
}

export function getReleaseVideos(releases: Release[]): { release: Release; url: string }[] {
  return [...releases].sort((a, b) => b.year - a.year).flatMap((release) => {
    const video = getStreamingLinks(release.streamingLinks).find((link) => link.platform === "youtube");
    return video ? [{ release, url: video.url }] : [];
  });
}
