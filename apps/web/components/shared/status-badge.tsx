import { cn } from "@/lib/cn";

export function StatusBadge({ children, active = false }: { children: string; active?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        active ? "border-transparent bg-accent text-accent-foreground" : "text-muted-foreground",
      )}
    >
      {children}
    </span>
  );
}
