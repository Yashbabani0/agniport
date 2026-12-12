import { Benefits } from "@/components/home/benefits";
import { Closing } from "@/components/home/closing";
import { DeveloperExperience } from "@/components/home/developer-experience";
import { Features } from "@/components/home/features";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { Products } from "@/components/home/products";
import { PlanCard } from "@/components/pricing/plan-card";
import { Section } from "@/components/shared/section";
import { Accordion } from "@/components/ui/accordion";
import { ButtonLink } from "@/components/ui/button";
import { homeFaqs } from "@/config/faqs";
import { plans } from "@/config/pricing";
import { byStatus } from "@/config/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "AgniPort: Transactional Email API for developers",
  description:
    "AgniPort is a developer communication platform starting with a transactional email API: sending domains, templates, delivery webhooks and analytics.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <Hero />
      <Products />
      <DeveloperExperience />
      <Features />
      <Benefits />
      <Section className="border-t" title="How AgniPort works" intro="Three steps from your domain to a monitored inbox delivery.">
        <HowItWorks />
      </Section>
      <Section
        className="border-t"
        title="Transactional email pricing"
        intro={byStatus("Planned launch pricing, in US dollars.", "Monthly plans, in US dollars.")}
      >
        <div className="grid gap-4 lg:grid-cols-3">
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>
        <ButtonLink href="/pricing" variant="outline" className="mt-8">
          Compare all plan features
        </ButtonLink>
      </Section>
      <Section className="border-t" title="Frequently asked questions">
        <div className="max-w-3xl">
          <Accordion items={homeFaqs} />
        </div>
      </Section>
      <Closing />
    </>
  );
}
