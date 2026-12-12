import type { MetadataRoute } from "next";
import { hasContactChannel } from "@/config/contact";
import { siteConfig } from "@/config/site";
import { legalDocuments } from "@/content/legal/documents";
import { source } from "@/lib/source";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/pricing",
    "/about",
    "/changelog",
    ...(hasContactChannel() ? ["/contact"] : []),
    ...legalDocuments.filter((d) => d.reviewed).map((d) => `/${d.slug}`),
  ];
  return [
    ...paths.map((path) => ({ url: `${siteConfig.url}${path}` })),
    ...source.getPages().map((page) => ({ url: new URL(page.url, siteConfig.url).toString() })),
  ];
}
