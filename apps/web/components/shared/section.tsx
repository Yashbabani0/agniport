import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/cn";

interface Props {
  id?: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Section({ id, title, intro, children, className }: Props) {
  return (
    <section id={id} className={cn("py-20 sm:py-28", className)}>
      <Container>
        <Reveal>
          <div className="mb-12 max-w-2xl">
            <h2 className="type-section">{title}</h2>
            {intro ? <p className="type-lead mt-4 text-muted-foreground">{intro}</p> : null}
          </div>
          {children}
        </Reveal>
      </Container>
    </section>
  );
}
