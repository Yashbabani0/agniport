import { ImageResponse } from "next/og";
import { brand } from "@/config/brand";
import { siteConfig } from "@/config/site";

export const alt = "AgniPort: communication infrastructure for modern developers";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          backgroundColor: brand.dark,
          backgroundImage: `radial-gradient(circle at 90% 110%, ${brand.red}55, ${brand.dark} 55%)`,
          color: brand.foreground,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 36 }}>
          <svg width="56" height="56" viewBox="0 0 32 32">
            <path d="M4 4h24v19h-6v5H10v-5H4z" fill="none" stroke={brand.foreground} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M16.6 8c.6 3.2 4.4 4.9 4.4 8.8a5 5 0 0 1-10 0c0-1.9.9-3.3 2.2-4.4.1 1.3.7 2.2 1.6 2.6-.5-2.6.2-5.1 1.8-7z" fill={brand.red} />
          </svg>
          {siteConfig.name}
        </div>
        <div style={{ display: "flex", fontSize: 78, lineHeight: 1.05, letterSpacing: -3, maxWidth: 940 }}>
          Communication infrastructure for modern developers.
        </div>
        <div style={{ display: "flex", fontSize: 28, color: brand.muted }}>
          {siteConfig.launchStatus === "launched" ? "Transactional Email API" : "Transactional Email API coming in V1"}
        </div>
      </div>
    ),
    size,
  );
}
