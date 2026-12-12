import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { Section } from "@/components/shared/section";
import { byStatus, siteConfig } from "@/config/site";
import { highlight } from "@/lib/highlight";
import { cn } from "@/lib/cn";

function Feature({ title, text, className, children }: { title: string; text: string; className: string; children: ReactNode }) {
  return (
    <li className={cn("flex min-w-0 flex-col justify-between gap-8 rounded-xl border bg-card p-6 transition-[border-color,transform] duration-300 ease-premium hover:-translate-y-0.5 hover:border-muted-foreground motion-reduce:transform-none", className)}>
      <div>
        <h3 className="type-card">{title}</h3>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-foreground">{text}</p>
      </div>
      <figure>
        {children}
        <figcaption className="mt-2 text-xs text-muted-foreground">Illustrative</figcaption>
      </figure>
    </li>
  );
}

const panel = "rounded-lg border bg-background";

/** Sample shape only: relative heights with no units, so it cannot read as real volume. */
const bars = [34, 48, 41, 62, 55, 70, 58, 76, 66, 84, 72, 90];

export function Features() {
  return (
    <Section id="email-features" className="border-t" title={byStatus("Email infrastructure planned for V1", "Email infrastructure")} intro="Sending, domains, templates and delivery feedback in one place, with organization-based accounts and API key management.">
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <Feature className="lg:col-span-3" title="Transactional Email API" text="Send password resets, receipts and alerts with one request.">
          <pre className={cn(panel, "overflow-x-auto p-4 font-mono text-xs leading-6")} tabIndex={0} aria-label="Example API call">
            <code>{highlight(`POST ${siteConfig.emailEndpoint}\n{ "to": ["user@example.com"],\n  "subject": "Your receipt" }`)}</code>
          </pre>
        </Feature>

        <Feature className="lg:col-span-3" title="Sending domains" text="Add your domain, publish its DNS records and see whether it is verified.">
          <div className={cn(panel, "text-xs")}>
            <p className="flex items-center justify-between gap-3 border-b px-4 py-3">
              <span className="truncate font-mono">mail.yourdomain.example</span>
              <span className="flex items-center gap-1 text-success">
                <Check aria-hidden className="size-3.5" /> Verified
              </span>
            </p>
            <ul className="px-4 py-2">
              {["Ownership record", "Sending record"].map((r) => (
                <li key={r} className="flex justify-between py-1.5">
                  <span className="text-muted-foreground">{r}</span>
                  <span>Found</span>
                </li>
              ))}
            </ul>
          </div>
        </Feature>

        <Feature className="lg:col-span-2" title="Email templates" text="Reuse a layout and fill in the details per message.">
          <div className={cn(panel, "space-y-2 p-4 font-mono text-xs")}>
            <p>Hi {"{{first_name}}"},</p>
            <p className="text-muted-foreground">Your order {"{{order_id}}"} is on its way.</p>
            <p className="w-fit rounded-sm bg-primary px-2.5 py-1 text-primary-foreground">Track order</p>
          </div>
        </Feature>

        <Feature className="lg:col-span-4" title="Delivery analytics" text="See how much was sent, delivered and bounced. Reporting depth depends on your plan.">
          <div className={cn(panel, "p-4")}>
            <svg viewBox="0 0 240 80" preserveAspectRatio="none" role="img" aria-label="Sample bar chart of delivered and bounced messages" className="h-28 w-full">
              {bars.map((h, i) => (
                <g key={i}>
                  <rect x={i * 20 + 3} y={80 - h * 0.8} width="14" height={h * 0.8 - 5} className="fill-muted-foreground/45" />
                  <rect x={i * 20 + 3} y="76" width="14" height="4" className="fill-destructive" />
                </g>
              ))}
            </svg>
            <p className="mt-3 flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span aria-hidden className="size-2 bg-muted-foreground/45" />Delivered</span>
              <span className="flex items-center gap-1.5"><span aria-hidden className="size-2 bg-destructive" />Bounced</span>
            </p>
          </div>
        </Feature>

        <Feature className="lg:col-span-3" title="Delivery webhooks" text="Receive an event at your endpoint when a message changes state.">
          <ul className={cn(panel, "divide-y font-mono text-xs")}>
            {[["email.sent", "bg-brand-flame"], ["email.delivered", "bg-success"], ["email.bounced", "bg-destructive"]].map(([name, dot]) => (
              <li key={name} className="flex items-center gap-3 px-4 py-2.5">
                <span aria-hidden className={cn("size-2 rounded-full", dot)} />
                {name}
                <span className="ml-auto text-muted-foreground">msg_example</span>
              </li>
            ))}
          </ul>
        </Feature>

        <Feature className="md:col-span-2 lg:col-span-3" title="Email authentication" text="Authenticate your domain so receiving servers can check that mail really comes from you.">
          <dl className={cn(panel, "divide-y text-xs")}>
            {[["SPF", "Which servers may send"], ["DKIM", "A signature on each message"], ["DMARC", "What to do when checks fail"]].map(([k, v]) => (
              <div key={k} className="flex items-center gap-4 px-4 py-2.5">
                <dt className="w-14 font-mono font-semibold">{k}</dt>
                <dd className="text-muted-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </Feature>
      </ul>
    </Section>
  );
}
