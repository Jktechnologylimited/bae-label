function parseOrigin(value: string, variable: string): string {
  if (URL.canParse(value)) {
    const url = new URL(value);
    if ((url.protocol === "https:" || url.protocol === "http:") &&
        !url.username && !url.password && url.pathname === "/" && !url.search && !url.hash) {
      return url.origin;
    }
  }
  throw new Error(`${variable} must identify an HTTP(S) origin without credentials, a path, query or fragment.`);
}

export function configuredSiteOrigin(): string | undefined {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return parseOrigin(configured, "NEXT_PUBLIC_SITE_URL");

  if (process.env.VERCEL_ENV === "production") {
    const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
    if (productionHost) return parseOrigin(`https://${productionHost}`, "VERCEL_PROJECT_PRODUCTION_URL");
  }

  const deploymentHost = process.env.VERCEL_URL?.trim();
  if (deploymentHost) return parseOrigin(`https://${deploymentHost}`, "VERCEL_URL");
}

/** Stable origin for canonical URLs, social cards, robots and the sitemap. */
export function siteOrigin(): string {
  const configured = configuredSiteOrigin();
  if (configured) return configured;
  if (process.env.NODE_ENV === "production") {
    throw new Error("Set NEXT_PUBLIC_SITE_URL to the public site origin or enable Vercel system environment variables before building.");
  }
  return "http://localhost:3000";
}
