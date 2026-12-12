import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

/** The mark is a network port socket with a flame seated in it. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-7", className)}>
      <path d="M4 4h24v19h-6v5H10v-5H4z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M16.6 8c.6 3.2 4.4 4.9 4.4 8.8a5 5 0 0 1-10 0c0-1.9.9-3.3 2.2-4.4.1 1.3.7 2.2 1.6 2.6-.5-2.6.2-5.1 1.8-7z" className="fill-brand-red" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-[1.0625rem] font-semibold tracking-tight">
      <LogoMark />
      {siteConfig.name}
    </span>
  );
}
