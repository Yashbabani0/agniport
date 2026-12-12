import { Section } from "@/components/shared/section";
import { byStatus, siteConfig } from "@/config/site";
import { exampleResponse, snippets } from "@/content/snippets";
import { highlight } from "@/lib/highlight";
import { CodeShowcase } from "./code-showcase";

const notes = [
  { title: "One HTTP request", text: "Send JSON to a single endpoint from any language that can make an HTTP call." },
  { title: "Keys you manage", text: "API key management is part of V1. Keep keys on your server, never in browser code." },
  { title: "Follow up with webhooks", text: "The response acknowledges the request. Delivery webhooks report what happens next." },
];

export function DeveloperExperience() {
  const samples = snippets.map((s) => ({ ...s, rendered: highlight(s.code) }));
  return (
    <Section
      id="developer-experience"
      className="border-t"
      title="Send an email from your own code"
      intro={byStatus("A preview of the planned API.", "How a send request looks.")}
    >
      <div className="grid gap-10 lg:grid-cols-[1fr_1.7fr]">
        <div>
          <dl className="space-y-8">
            {notes.map((n) => (
              <div key={n.title}>
                <dt className="font-semibold">{n.title}</dt>
                <dd className="mt-1.5 leading-relaxed text-muted-foreground">{n.text}</dd>
              </div>
            ))}
          </dl>
          {siteConfig.apiContractFinal ? null : (
            <p className="mt-10 border-l-2 border-brand-flame pl-4 text-sm leading-relaxed text-muted-foreground">
              Request and response fields are illustrative and may change before the API contract is final. No SDKs have been published.
            </p>
          )}
        </div>
        <CodeShowcase samples={samples} endpoint={siteConfig.emailEndpoint} response={highlight(exampleResponse)} />
      </div>
    </Section>
  );
}
