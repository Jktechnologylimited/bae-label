/** Public page copy shared by metadata and social images. */
export const SEO_PAGES = {
  "events": {
    "title": "Live Shows, Tours & Events",
    "description": "Discover upcoming BAE live shows, tours and label showcases. Explore the lineup, venues and ticket options from across our three-label collective.",
    "headline": "Live shows. One movement."
  },
  "artists": {
    "title": "Artists & Label Roster",
    "description": "Meet the artists of BigDripUniverse, AG20 and ElmayanaConcept. Explore the BAE roster and discover the voices and sounds behind our music.",
    "headline": "Meet your next favourite artist."
  },
  "releases": {
    "title": "New Music, Albums, EPs & Singles",
    "description": "Discover albums, EPs and singles from BigDripUniverse, AG20 and ElmayanaConcept. Explore BAE releases, tracklists and links to listen.",
    "headline": "Different sounds. One vision."
  },
  "news": {
    "title": "Music News & Label Announcements",
    "description": "Catch the latest BAE announcements, new music and label news. Explore stories and updates from BigDripUniverse, AG20 and ElmayanaConcept.",
    "headline": "Stay close to the movement."
  },
  "tickets": {
    "title": "Concert & Live Show Tickets",
    "description": "Find tickets to upcoming BAE concerts and label showcases. Explore events, choose your ticket tier and get ready to experience the music live.",
    "headline": "Your next night starts here."
  },
  "about": {
    "title": "About Our Music Label Collective",
    "description": "Discover BAE, the music label collective uniting BigDripUniverse, AG20 and ElmayanaConcept through music, creativity, culture and community.",
    "headline": "Three labels. One movement."
  },
  "contact": {
    "title": "Contact the BAE Team",
    "description": "Contact BAE about artist collaborations, partnerships, press and general enquiries. Connect with the team behind our three-label music collective.",
    "headline": "Let’s make something happen."
  },
  "culture": {
    "title": "Music, Art & Culture",
    "description": "Explore the stories, fashion, art and creative communities behind BAE. Discover the culture connecting our three labels and the people shaping the movement.",
    "headline": "More than the music."
  },
  "media": {
    "title": "Music Videos, Photos & Playlists",
    "description": "Explore BAE music videos, live photos, playlists and podcasts. Get closer to the artists, performances and moments from across our three labels.",
    "headline": "Watch. Listen. Get closer."
  },
  "faqs": {
    "title": "FAQs: Tickets, Events & Our Labels",
    "description": "Find answers to common questions about BAE, our labels, live events and tickets. Get the information you need before your next show.",
    "headline": "Your questions, answered."
  },
  "privacy": {
    "title": "Privacy Policy",
    "description": "Learn how BAE collects, uses and protects personal information, including your rights when using our website, accounts and ticketing services.",
    "headline": "Your privacy matters."
  },
  "terms": {
    "title": "Terms & Conditions",
    "description": "Read the terms governing the BAE website, accounts and ticket purchases, including the conditions that apply when you use our services.",
    "headline": "Know where you stand."
  },
  "cookies": {
    "title": "Cookie Policy",
    "description": "Learn how BAE uses cookies and similar technologies, what they do and how to manage your preferences when visiting our website.",
    "headline": "Understand your preferences."
  }
} as const;
export type SeoPage = keyof typeof SEO_PAGES;
