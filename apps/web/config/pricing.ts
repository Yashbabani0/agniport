export type PlanId = "free" | "starter" | "scale";

export interface Plan {
  id: PlanId;
  name: string;
  summary: string;
  monthlyUsd: number;
  emailsPerMonth: number;
  /** undefined: no daily limit has been published for this plan. */
  dailyCap?: number;
  sendingDomains: number;
  analytics: string;
  /** null: no extra emails; upgrade to continue. */
  overageUsdPer1000: number | null;
  /** null: not available on this plan. */
  dedicatedIpUsdPerMonth: number | null;
  highlighted: boolean;
}

export const plans: readonly Plan[] = [
  {
    id: "free",
    name: "Free",
    summary: "For building and testing your first integration.",
    monthlyUsd: 0,
    emailsPerMonth: 3000,
    dailyCap: 100,
    sendingDomains: 1,
    analytics: "Sent, delivered and bounced counts",
    overageUsdPer1000: null,
    dedicatedIpUsdPerMonth: null,
    highlighted: false,
  },
  {
    id: "starter",
    name: "Starter",
    summary: "For applications sending real mail every day.",
    monthlyUsd: 9,
    emailsPerMonth: 15000,
    sendingDomains: 5,
    analytics: "Delivery trends and bounce breakdowns",
    overageUsdPer1000: 1,
    dedicatedIpUsdPerMonth: null,
    highlighted: true,
  },
  {
    id: "scale",
    name: "Scale",
    summary: "For higher volume and detailed reporting.",
    monthlyUsd: 35,
    emailsPerMonth: 100000,
    sendingDomains: 20,
    analytics: "Per-domain and per-tag reporting, plus CSV export",
    overageUsdPer1000: 1,
    dedicatedIpUsdPerMonth: 35,
    highlighted: false,
  },
];

export const includedInEveryPlan = ["Email API", "Email templates", "Delivery webhooks"] as const;

export const formatNumber = (n: number) => new Intl.NumberFormat("en-US").format(n);
export const formatUsd = (n: number) => `$${formatNumber(n)}`;

export const overageLabel = (p: Plan) =>
  p.overageUsdPer1000 === null ? "Upgrade to continue" : `${formatUsd(p.overageUsdPer1000)} per 1,000 emails`;

export const dedicatedIpLabel = (p: Plan) =>
  p.dedicatedIpUsdPerMonth === null
    ? "Not available"
    : `${formatUsd(p.dedicatedIpUsdPerMonth)} per IP/month, by request`;

export function getPlan(id: PlanId): Plan {
  const plan = plans.find((p) => p.id === id);
  if (!plan) throw new Error(`Unknown plan: ${id}`);
  return plan;
}
