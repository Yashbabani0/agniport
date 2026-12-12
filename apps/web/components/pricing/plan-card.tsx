import { Check, Minus } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { dedicatedIpLabel, formatNumber, formatUsd, includedInEveryPlan, overageLabel, type Plan } from "@/config/pricing";
import { isLaunched, siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

export function PlanCard({ plan, detailed = false }: { plan: Plan; detailed?: boolean }) {
  const Title = detailed ? "h2" : "h3";
  const facts = [
    `${formatNumber(plan.emailsPerMonth)} emails per month`,
    ...(plan.dailyCap ? [`Daily cap of ${formatNumber(plan.dailyCap)} emails`] : []),
    `${plan.sendingDomains} sending ${plan.sendingDomains === 1 ? "domain" : "domains"}`,
  ];
  const full = [...facts, plan.analytics, ...includedInEveryPlan];
  const list = detailed ? full : facts;

  return (
    <article
      className={cn(
        "flex min-w-0 flex-col rounded-xl border bg-card p-7 transition-[border-color,transform] duration-300 ease-premium hover:-translate-y-1 motion-reduce:transform-none",
        plan.highlighted ? "border-brand-red shadow-panel" : "hover:border-muted-foreground",
      )}
    >
      <Title className="type-card">{plan.name}</Title>
      <p className="mt-2 text-sm text-muted-foreground lg:min-h-10">{plan.summary}</p>
      <p className="mt-6 flex items-baseline gap-1.5">
        <span className="text-5xl font-semibold tracking-tight">{formatUsd(plan.monthlyUsd)}</span>
        <span className="text-sm text-muted-foreground">USD / month</span>
      </p>
      {isLaunched ? (
        <ButtonLink href={siteConfig.signUpUrl} variant={plan.highlighted ? "primary" : "outline"} className="mt-6">
          Get started with {plan.name}
        </ButtonLink>
      ) : null}
      <ul className="mt-7 space-y-3 border-t pt-7 text-[0.9375rem]">
        {list.map((item) => (
          <li key={item} className="flex gap-3">
            <Check aria-hidden className="mt-1 size-4 shrink-0 text-brand-red" />
            {item}
          </li>
        ))}
      </ul>
      {detailed ? (
        <dl className="mt-6 space-y-4 border-t pt-6 text-sm">
          <div>
            <dt className="text-muted-foreground">Extra emails</dt>
            <dd className="mt-1">{overageLabel(plan)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{plan.dedicatedIpUsdPerMonth === null ? "Dedicated IP" : "Dedicated IP (paid add-on)"}</dt>
            <dd className={cn("mt-1 flex items-center gap-2", plan.dedicatedIpUsdPerMonth === null && "text-muted-foreground")}>
              {plan.dedicatedIpUsdPerMonth === null ? <Minus aria-hidden className="size-4" /> : null}
              {dedicatedIpLabel(plan)}
            </dd>
          </div>
        </dl>
      ) : null}
    </article>
  );
}
