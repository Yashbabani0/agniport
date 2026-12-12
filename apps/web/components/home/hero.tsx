import { Container } from "@/components/layout/container";
import { DeliveryPath } from "@/components/illustrations/delivery-path";
import { ButtonLink } from "@/components/ui/button";
import { primaryCta } from "@/lib/navigation";
import { byStatus, siteConfig } from "@/config/site";
import { highlight } from "@/lib/highlight";

const request = `POST ${siteConfig.emailEndpoint}
{
  "from": "hello@yourdomain.example",
  "to": ["user@example.com"],
  "subject": "Reset your password"
}`;

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b">
      <div aria-hidden className="absolute inset-0 bg-grid [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      <div aria-hidden className="absolute inset-0 bg-ember" />
      <Container className="relative pt-10 pb-16 sm:pt-14 sm:pb-24">
        {byStatus(
          <p className="mb-8 flex animate-rise items-center gap-2.5 text-sm text-muted-foreground">
            <span aria-hidden className="size-2 shrink-0 rounded-full bg-brand-flame" />
            Introducing AgniPort. Transactional Email API coming in V1.
          </p>,
          null,
        )}
        <h1 className="type-hero max-w-[17ch] animate-rise [animation-delay:60ms]">Communication infrastructure for modern developers.</h1>
        <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <p className="type-lead max-w-xl animate-rise text-muted-foreground [animation-delay:140ms]">
            Send transactional emails through powerful APIs and build communication experiences that scale with your business.
          </p>
          <div className="flex animate-rise flex-wrap gap-3 [animation-delay:220ms]">
            <ButtonLink href={primaryCta.href}>{primaryCta.label}</ButtonLink>
            <ButtonLink href="#developer-experience" variant="outline">
              See the API example
            </ButtonLink>
          </div>
        </div>
        <div className="mt-14 animate-rise [animation-delay:320ms]">
          <DeliveryPath request={highlight(request)} />
        </div>
      </Container>
    </section>
  );
}
