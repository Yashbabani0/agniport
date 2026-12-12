import { Section } from "@/components/shared/section";

const benefits = [
  ["Developer-first API design", "Predictable HTTP requests and JSON responses, designed around the code you write."],
  ["Centralized communication management", "Domains, templates, keys and delivery data for your organization in one account."],
  ["Flexible subscription pricing", "A free plan and two paid plans, with per-thousand overage on the paid ones."],
  ["Multiple communication channels planned", "Email comes first. SMS, WhatsApp and App Push are on the roadmap, without dates."],
  ["Straightforward integration", "Verify a domain, create a key and call the API."],
  ["Actionable delivery insights", "Know what was delivered and what bounced, so you can act on it."],
] as const;

export function Benefits() {
  return (
    <Section className="border-t" title="Built for developers and businesses" intro="What AgniPort is designed to give you.">
      <dl className="grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
        {benefits.map(([title, text]) => (
          <div key={title} className="border-t py-7">
            <dt className="font-semibold">{title}</dt>
            <dd className="mt-2 leading-relaxed text-muted-foreground">{text}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
