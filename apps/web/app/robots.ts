import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

// Unfinished pages use a noindex tag instead of Disallow, so crawlers can read it.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteConfig.url}/sitemap.xml` };
}
