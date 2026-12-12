import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";

export function PageHeader({ title, intro }: { title: string; intro: ReactNode }) {
  return (
    <header className="border-b bg-grid">
      <Container className="py-16 sm:py-24">
        <h1 className="type-hero max-w-[16ch] animate-rise">{title}</h1>
        <p className="type-lead mt-6 max-w-2xl animate-rise text-muted-foreground [animation-delay:90ms]">{intro}</p>
      </Container>
    </header>
  );
}
