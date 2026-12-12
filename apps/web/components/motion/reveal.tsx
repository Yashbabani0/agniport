"use client";

import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { reveal } from "@/lib/motion";

/** Fades a section in once. The root layout's <noscript> rule keeps it visible without JS. */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.div
      data-reveal
      className={className}
      variants={reveal}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
    >
      {children}
    </m.div>
  );
}
