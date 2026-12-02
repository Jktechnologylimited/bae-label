export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Artists", href: "/artists" },
  { label: "Releases", href: "/releases" },
  { label: "Events", href: "/events" },
  { label: "Media", href: "/media" },
  { label: "BAE Culture", href: "/culture" },
  { label: "News", href: "/news" },
  { label: "About", href: "/about" },
];

const socialProfiles = [
  { label: "Instagram", icon: "instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM_URL, host: "instagram.com", path: /^\/[\w.]+\/?$/ },
  { label: "X", icon: "x", href: process.env.NEXT_PUBLIC_X_URL, host: "x.com", path: /^\/\w+\/?$/ },
  { label: "YouTube", icon: "youtube", href: process.env.NEXT_PUBLIC_YOUTUBE_URL, host: "youtube.com", path: /^\/(?:@[^/]+|(?:channel|c|user)\/[^/]+)\/?$/ },
  { label: "TikTok", icon: "tiktok", href: process.env.NEXT_PUBLIC_TIKTOK_URL, host: "tiktok.com", path: /^\/@[\w.]+\/?$/ },
  { label: "Spotify", icon: "spotify", href: process.env.NEXT_PUBLIC_SPOTIFY_URL, host: "open.spotify.com", path: /^\/(?:intl-[\w-]+\/)?(?:artist|user|playlist)\/[^/]+\/?$/ },
];

export const SOCIAL_LINKS = socialProfiles.flatMap(({ label, icon, href, host, path }) => {
  if (!href) return [];
  try {
    const url = new URL(href.trim());
    if (url.protocol !== "https:" || url.username || url.password || url.port ||
        url.hostname.replace(/^www\./, "") !== host || !path.test(url.pathname)) return [];
    return [{ label, icon, href: url.href }];
  } catch {
    return [];
  }
});

export const FOOTER_COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Artists", href: "/artists" },
      { label: "Releases", href: "/releases" },
      { label: "Events", href: "/events" },
      { label: "Media", href: "/media" },
      { label: "BAE Culture", href: "/culture" },
      { label: "News", href: "/news" },
    ],
  },
  {
    title: "Our Labels",
    links: [
      { label: "BigDripUniverse", href: "/artists?label=bigdripuniverse" },
      { label: "AG20", href: "/artists?label=ag20" },
      { label: "ElmayanaConcept", href: "/artists?label=elmayanaconcept" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQs", href: "/faqs" },
      { label: "Contact Us", href: "/contact" },
      { label: "Ticket Help", href: "/faqs#tickets" },
      { label: "Submissions", href: "/contact#submissions" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms & Conditions", href: "/terms" },
      { label: "Cookie Policy", href: "/cookies" },
    ],
  },
];
