import { Container } from "@/components/layout/container";
import { ComparisonTable } from "@/components/pricing/comparison-table";
import { PlanCard } from "@/components/pricing/plan-card";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { Accordion } from "@/components/ui/accordion";
import { pricingFaqs } from "@/config/faqs";
import { formatNumber, formatUsd, getPlan, plans } from "@/config/pricing";
import { byStatus } from "@/config/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Transactional Email API pricing",
  description: byStatus(
    "Planned launch pricing for the AgniPort email API: Free at $0, Starter at $9 and Scale at $35 per month, with domains, analytics and overage explained.",
    "AgniPort email API pricing: Free at $0, Starter at $9 and Scale at $35 per month, with domains, analytics and overage explained.",
  ),
  path: "/pricing",
});

const starter = getPlan("starter");
const scale = getPlan("scale");
const extra = 5000;
const exampleTotal = starter.monthlyUsd + (extra / 1000) * (starter.overageUsdPer1000 ?? 0);

export default function PricingPage() {
  return (
    <>
      <PageHeader
        title="Transactional email pricing"
        intro={byStatus(
          "Planned launch pricing in US dollars. AgniPort is in pre-launch, so plans cannot be purchased yet.",
          "Monthly plans in US dollars. Every plan includes the email API, templates and delivery webhooks.",
        )}
      />
      <Container className="py-16">
        <div className="grid gap-4 lg:grid-cols-3">
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} detailed />
          ))}
        </div>
      </Container>

      <Section className="border-t" title="Compare plans">
        <ComparisonTable />
      </Section>

      <Section className="border-t" title="Extra emails and dedicated IPs">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border bg-card p-7">
            <h3 className="type-card">How overage works</h3>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Starter and Scale can send beyond the monthly allowance at {formatUsd(starter.overageUsdPer1000 ?? 0)} per 1,000 extra emails. Free has no overage: upgrade to continue.
            </p>
            <p className="mt-5 border-t pt-5 text-sm">
              Example: {formatNumber(starter.emailsPerMonth + extra)} emails on Starter is {formatUsd(starter.monthlyUsd)} plus {formatNumber(extra)} extra emails, for {formatUsd(exampleTotal)} that month.
            </p>
          </div>
          <div id="dedicated-ip" className="rounded-xl border bg-card p-7">
            <h3 className="type-card">Dedicated IP add-on</h3>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              A dedicated IP is available only to Scale customers, at {formatUsd(scale.dedicatedIpUsdPerMonth ?? 0)} per IP per month, in addition to the plan price.
            </p>
            <p className="mt-5 border-t pt-5 text-sm">It is provided by request and is not added automatically. It is not available on Free or Starter.</p>
          </div>
        </div>
      </Section>

      <Section className="border-t" title="Pricing questions">
        <div className="max-w-3xl">
          <Accordion items={pricingFaqs} />
        </div>
      </Section>
    </>
  );
}
