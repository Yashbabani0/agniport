import { Container } from "@/components/layout/container";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Container className="py-32">
      <h1 className="type-section">Page not found</h1>
      <p className="type-lead mt-4 text-muted-foreground">There is no page at this address.</p>
      <ButtonLink href="/" className="mt-8">
        Go to the home page
      </ButtonLink>
    </Container>
  );
}
