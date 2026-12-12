"use client";

import { Check, Copy, Play } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { transition } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface Sample {
  id: string;
  label: string;
  note: string;
  code: string;
  rendered: ReactNode;
}

type Phase = "idle" | "sending" | "done";

export function CodeShowcase({ samples, endpoint, response }: { samples: Sample[]; endpoint: string; response: ReactNode }) {
  const [active, setActive] = useState(0);
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  const [phase, setPhase] = useState<Phase>("idle");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const timers = useRef<number[]>([]);
  const sample = samples[active] ?? samples[0]!;

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  function onKeyDown(e: KeyboardEvent) {
    const last = samples.length - 1;
    const next =
      e.key === "ArrowRight" ? (active === last ? 0 : active + 1)
      : e.key === "ArrowLeft" ? (active === 0 ? last : active - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    setCopy("idle");
    tabs.current[next]?.focus();
  }

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(sample.code);
      setCopy("copied");
    } catch {
      setCopy("failed");
    }
    timers.current.push(window.setTimeout(() => setCopy("idle"), 2000));
  }

  function run() {
    setPhase("sending");
    timers.current.push(window.setTimeout(() => setPhase("done"), 900));
  }

  return (
    <div className="min-w-0 overflow-hidden rounded-xl border bg-card shadow-panel">
      <div className="flex items-center gap-3 border-b px-4 py-3 font-mono text-xs">
        <span className="rounded-sm bg-accent px-2 py-0.5 font-semibold text-accent-foreground">POST</span>
        <span>{endpoint}</span>
        <span className="ml-auto font-sans text-muted-foreground">Illustrative</span>
      </div>
      <div className="flex items-center justify-between gap-2 border-b pr-2">
        <div role="tablist" aria-label="Language" onKeyDown={onKeyDown} className="flex min-w-0 overflow-x-auto">
          {samples.map((s, i) => (
            <button
              key={s.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${s.id}`}
              aria-selected={i === active}
              aria-controls="code-panel"
              tabIndex={i === active ? 0 : -1}
              onClick={() => {
                setActive(i);
                setCopy("idle");
              }}
              className={cn(
                "border-b-2 px-3 py-2.5 text-sm -outline-offset-2 sm:px-4",
                i === active ? "border-brand-red" : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
        <button type="button" onClick={onCopy} className="flex shrink-0 items-center gap-1.5 rounded-sm px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground">
          {copy === "copied" ? <Check aria-hidden className="size-3.5" /> : <Copy aria-hidden className="size-3.5" />}
          <span aria-live="polite">{copy === "copied" ? "Copied" : copy === "failed" ? "Copy failed" : "Copy"}</span>
        </button>
      </div>
      <div id="code-panel" role="tabpanel" aria-labelledby={`tab-${sample.id}`}>
        <pre tabIndex={0} aria-label={`${sample.label} example`} className="h-[26rem] overflow-auto p-5 font-mono text-[0.8125rem] leading-6">
          <code>{sample.rendered}</code>
        </pre>
        <p className="border-t px-5 py-3 text-sm text-muted-foreground">{sample.note}</p>
      </div>
      <div className="border-t bg-background p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={run} disabled={phase === "sending"} className={buttonVariants({ variant: "outline", size: "sm" })}>
            <Play aria-hidden className="size-3.5" />
            Play example request
          </button>
          <p aria-live="polite" className="font-mono text-xs">
            {phase === "idle" ? <span className="text-muted-foreground">Nothing is sent</span> : null}
            {phase === "sending" ? <span className="text-brand-red">Sending example…</span> : null}
            {phase === "done" ? <span className="text-success">202 Accepted (example)</span> : null}
          </p>
        </div>
        <div className="mt-3 h-24">
          <AnimatePresence>
            {phase === "done" ? (
              <m.pre initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={transition} className="font-mono text-xs leading-6">
                <code>{response}</code>
              </m.pre>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
