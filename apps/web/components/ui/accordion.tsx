"use client";

import { Plus } from "lucide-react";
import * as m from "motion/react-m";
import { useId, useState } from "react";
import type { Faq } from "@/config/faqs";
import { transition } from "@/lib/motion";
import { cn } from "@/lib/cn";

export function Accordion({ items }: { items: readonly Faq[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();

  return (
    <div className="border-t">
      {items.map((item, i) => {
        const expanded = open === i;
        return (
          <div key={item.question} className="border-b">
            <h3>
              <button
                type="button"
                id={`${id}-button-${i}`}
                aria-expanded={expanded}
                aria-controls={`${id}-panel-${i}`}
                onClick={() => setOpen(expanded ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-5 text-left text-base font-medium"
              >
                {item.question}
                <Plus aria-hidden className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-premium", expanded && "rotate-45")} />
              </button>
            </h3>
            <m.div
              id={`${id}-panel-${i}`}
              role="region"
              aria-labelledby={`${id}-button-${i}`}
              inert={!expanded}
              initial={false}
              animate={{ height: expanded ? "auto" : 0, opacity: expanded ? 1 : 0 }}
              transition={transition}
              className="overflow-hidden"
            >
              <p className="max-w-[65ch] pb-6 text-muted-foreground leading-relaxed">{item.answer}</p>
            </m.div>
          </div>
        );
      })}
    </div>
  );
}
