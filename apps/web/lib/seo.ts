import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

interface PageSeo {
  title: string;
  description: string;
  path: string;
  index?: boolean;
}

export function buildMetadata({ title, description, path, index = true }: PageSeo): Metadata {
  const fullTitle = path === "/" ? title : `${title} | ${siteConfig.name}`;
  const images = [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${siteConfig.name}: developer communication infrastructure` }];
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: { title: fullTitle, description, url: path, siteName: siteConfig.name, type: "website", locale: "en_US", images },
    twitter: { card: "summary_large_image", title: fullTitle, description, images },
    robots: index ? { index: true, follow: true } : { index: false, follow: true },
  };
}
