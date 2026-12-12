"use client";

import { AppWindow, Inbox, Pause, Play, Server } from "lucide-react";
import * as m from "motion/react-m";
import { useEffect, useState } from "react";
import { LogoMark } from "@/components/logo";
import { siteConfig } from "@/config/site";
import { transition } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/lib/use-hydrated";
import { cn } from "@/lib/cn";

const nodes = [
  { label: "Application", detail: "your code", icon: <AppWindow aria-hidden className="size-5" /> },
  { label: "AgniPort API", detail: `POST ${siteConfig.emailEndpoint}`, icon: <LogoMark className="size-6" /> },
  { label: "Email Infrastructure", detail: "queue and send", icon: <Server aria-hidden className="size-5" /> },
  { label: "Recipient", detail: "inbox", icon: <Inbox aria-hidden className="size-5" /> },
];

const events = [
  { name: "email.queued", text: "Accepted by the API", dot: "bg-muted-foreground" },
  { name: "email.sent", text: "Handed to the mail server", dot: "bg-brand-flame" },
  { name: "email.delivered", text: "Recipient server accepted it", dot: "bg-success" },
];

function Wire({ delay }: { delay: number }) {
  return (
    <div aria-hidden className="relative mx-auto h-7 w-px bg-border md:mx-0 md:mt-7 md:h-px md:w-auto md:flex-1">
      <div className="packet-x absolute inset-0 hidden md:block" style={{ animationDelay: `${delay}s` }}>
        <span className="absolute top-1/2 left-0 h-1 w-6 -translate-y-1/2 rounded-full bg-linear-to-r from-transparent to-brand-flame" />
      </div>
      <div className="packet-y absolute inset-0 md:hidden" style={{ animationDelay: `${delay}s` }}>
        <span className="absolute top-0 left-1/2 h-3 w-1 -translate-x-1/2 rounded-full bg-brand-flame" />
      </div>
    </div>
  );
}

/** request is server-highlighted and passed in, so no highlighter ships to the browser. */
export function DeliveryPath({ request }: { request: React.ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useState(events.length);

  useEffect(() => {
    if (reduced || paused) return;
    const timer = window.setInterval(() => setStep((s) => (s + 1) % (events.length + 2)), 1100);
    return () => window.clearInterval(timer);
  }, [reduced, paused]);

  const visible = reduced ? events.length : Math.min(step, events.length);

  return (
    <figure data-paused={paused} className="overflow-hidden rounded-xl border bg-card shadow-panel">
      <div className="flex items-center justify-between gap-4 border-b px-4 py-2.5">
        <figcaption className="text-xs text-muted-foreground">Illustrative delivery path. This is not live traffic.</figcaption>
        {reduced ? null : (
          <button type="button" onClick={() => setPaused((p) => !p)} className="flex items-center gap-1.5 rounded-sm px-2 py-1 text-xs text-muted-foreground hover:text-foreground">
            {paused ? <Play aria-hidden className="size-3" /> : <Pause aria-hidden className="size-3" />}
            {paused ? "Play" : "Pause"}
            <span className="sr-only"> animation</span>
          </button>
        )}
      </div>

      <ol aria-label="Path of a message" className="flex flex-col px-5 py-8 md:flex-row md:items-start md:px-10">
        {nodes.map((node, i) => (
          <li key={node.label} className="contents">
            <div className="flex flex-col items-center text-center md:w-36">
              <span className={cn("grid size-14 place-items-center rounded-t-lg rounded-b-sm border bg-background", i === 1 && "border-brand-red")}>{node.icon}</span>
              <span className="mt-3 text-sm font-medium">{node.label}</span>
              <span className="mt-0.5 font-mono text-xs text-muted-foreground">{node.detail}</span>
            </div>
            {i < nodes.length - 1 ? <Wire delay={i * 0.8} /> : null}
          </li>
        ))}
      </ol>

      <div className="grid border-t md:grid-cols-2">
        <div className="min-w-0 border-b p-5 md:border-r md:border-b-0">
          <p className="mb-3 text-xs text-muted-foreground">Example request</p>
          <pre tabIndex={0} aria-label="Example request" className="overflow-x-auto font-mono text-xs leading-6">
            <code>{request}</code>
          </pre>
        </div>
        <div className="min-w-0 p-5">
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Example delivery events</span>
            <span className="font-mono text-success">202 Accepted</span>
          </div>
          <ul className="space-y-2">
            {events.map((event, i) => (
              <m.li
                key={event.name}
                initial={false}
                animate={{ opacity: i < visible ? 1 : 0, x: i < visible ? 0 : -8 }}
                transition={transition}
                className="flex items-start gap-3 rounded-md border bg-background px-3 py-2.5"
              >
                <span aria-hidden className={cn("mt-1.5 size-2 shrink-0 rounded-full", event.dot)} />
                <span className="min-w-0">
                  <span className="block font-mono text-xs">{event.name}</span>
                  <span className="block text-xs text-muted-foreground">{event.text}</span>
                </span>
              </m.li>
            ))}
          </ul>
        </div>
      </div>
    </figure>
  );
}
