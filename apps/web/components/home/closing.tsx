import { Container } from "@/components/layout/container";
import { ButtonLink } from "@/components/ui/button";
import { primaryCta } from "@/lib/navigation";
import { byStatus } from "@/config/site";

export function Closing() {
  return (
    <section className="relative overflow-hidden border-t">
      <div aria-hidden className="absolute inset-0 bg-ember" />
      <Container className="relative py-24 sm:py-32">
        <h2 className="type-section max-w-2xl">{byStatus("Plan your email integration before launch", "Send your first transactional email")}</h2>
        <p className="type-lead mt-4 max-w-xl text-muted-foreground">
          {byStatus("Compare the planned launch plans and read why AgniPort is being built.", "Choose a plan, verify your domain and integrate the API.")}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={primaryCta.href}>{primaryCta.label}</ButtonLink>
          <ButtonLink href="/about" variant="outline">
            About AgniPort
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
