export type LaunchStatus = "pre-launch" | "launched";

const launchStatus: LaunchStatus =
  process.env.NEXT_PUBLIC_LAUNCH_STATUS === "launched" ? "launched" : "pre-launch";

const dashboardUrl = process.env.NEXT_PUBLIC_DASHBOARD_URL || "https://dash.agniport.com";

export const siteConfig = {
  name: "AgniPort",
  url: "https://agniport.com",
  dashboardUrl,
  signUpUrl: process.env.NEXT_PUBLIC_SIGN_UP_URL || dashboardUrl,
  docsUrl: "/docs",
  apiReferenceUrl: process.env.NEXT_PUBLIC_API_REFERENCE_URL || null,
  launchStatus,
  version: "v1",
  /** Set to true once request and response shapes are final. */
  apiContractFinal: false,
  emailEndpoint: "/v1/email",
  description:
    "Developer-first communication infrastructure. AgniPort starts with a transactional email API, with SMS, WhatsApp and App Push planned.",
} as const;

export const isLaunched = siteConfig.launchStatus === "launched";

/** Choose copy by launch status, so launching never means rewriting pages. */
export function byStatus<T>(preLaunch: T, launched: T): T {
  return isLaunched ? launched : preLaunch;
}
