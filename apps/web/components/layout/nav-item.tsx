import Link from "next/link";
import { StatusBadge } from "@/components/shared/status-badge";
import type { NavItem } from "@/lib/navigation";
import { cn } from "@/lib/cn";

export function NavEntry({ item, onNavigate, className }: { item: NavItem; onNavigate?: () => void; className?: string }) {
  const body = (
    <>
      <span>{item.label}</span>
      {item.note ? <StatusBadge active={item.note === "V1"}>{item.note}</StatusBadge> : null}
    </>
  );
  const base = cn("flex items-center justify-between gap-6 rounded-sm px-3 py-2.5 text-sm", className);

  return item.href ? (
    <Link href={item.href} onClick={onNavigate} className={cn(base, "hover:bg-secondary")}>
      {body}
    </Link>
  ) : (
    <span className={cn(base, "text-muted-foreground")}>{body}</span>
  );
}
