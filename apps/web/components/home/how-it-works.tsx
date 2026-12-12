"use client";

import { Pause, Play } from "lucide-react";
import { AnimatePresence, useInView } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { transition } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/lib/use-hydrated";
import { cn } from "@/lib/cn";

const steps = [
  {
    title: "Configure your sending domain",
    text: "Add a domain you own and publish the DNS records so it can be verified and authenticated.",
    lines: ["domain  mail.yourdomain.example", "dns     records added", "status  verified"],
  },
  {
    title: "Integrate the AgniPort API",
    text: "Create an API key, store it on your server and send your first request.",
    lines: [`POST ${siteConfig.emailEndpoint}`, "Authorization: Bearer <your key>", "202 Accepted"],
  },
  {
    title: "Send and monitor transactional emails",
    text: "Follow each message through delivery webhooks and analytics.",
    lines: ["email.sent       msg_example", "email.delivered  msg_example", "email.bounced    msg_example_2"],
  },
];

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const reduced = usePrefersReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, { amount: 0.5 });
  const running = playing && inView && !reduced;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setActive((a) => (a + 1) % steps.length), 4500);
    return () => window.clearTimeout(timer);
  }, [running, active]);

  const step = steps[active] ?? steps[0]!;

  return (
    <div ref={root} className="grid gap-8 lg:grid-cols-2">
      <div>
        <ol>
          {steps.map((s, i) => (
            <li key={s.title} className="border-t">
              <button
                type="button"
                aria-current={i === active ? "step" : undefined}
                onClick={() => {
                  setActive(i);
                  setPlaying(false);
                }}
                className="group flex w-full gap-5 py-6 text-left"
              >
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-t-md rounded-b-sm border font-mono text-sm", i === active ? "border-transparent bg-primary text-primary-foreground" : "text-muted-foreground")}>{i + 1}</span>
                <span>
                  <span className="type-card block">{s.title}</span>
                  <span className="mt-2 block leading-relaxed text-muted-foreground">{s.text}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        {reduced ? null : (
          <button type="button" onClick={() => setPlaying((p) => !p)} className="flex items-center gap-1.5 rounded-sm text-xs text-muted-foreground hover:text-foreground">
            {playing ? <Pause aria-hidden className="size-3" /> : <Play aria-hidden className="size-3" />}
            {playing ? "Pause steps" : "Play steps"}
          </button>
        )}
      </div>
      <figure className="flex min-h-72 min-w-0 flex-col justify-between rounded-xl border bg-card bg-grid p-6">
        <AnimatePresence mode="wait" initial={false}>
          <m.ul key={active} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={transition} className="my-auto space-y-3">
            {step.lines.map((line) => (
              <li key={line} className="overflow-x-auto rounded-md border bg-background px-4 py-3 font-mono text-xs whitespace-pre">
                {line}
              </li>
            ))}
          </m.ul>
        </AnimatePresence>
        <figcaption className="mt-6 text-xs text-muted-foreground">Illustrative</figcaption>
      </figure>
    </div>
  );
}
