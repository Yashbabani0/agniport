import { Check, Minus } from "lucide-react";
import type { ReactNode } from "react";
import { dedicatedIpLabel, formatNumber, formatUsd, includedInEveryPlan, overageLabel, plans, type Plan } from "@/config/pricing";

const yes = (
  <>
    <Check aria-hidden className="size-4 text-brand-red" />
    <span className="sr-only">Included</span>
  </>
);
const no = (text: string): ReactNode => (
  <span className="flex items-start gap-2 text-muted-foreground">
    <Minus aria-hidden className="mt-0.5 size-4 shrink-0" />
    {text}
  </span>
);

const rows: { label: string; cell: (p: Plan) => ReactNode }[] = [
  { label: "Price per month", cell: (p) => formatUsd(p.monthlyUsd) },
  { label: "Emails per month", cell: (p) => formatNumber(p.emailsPerMonth) },
  { label: "Daily cap", cell: (p) => (p.dailyCap ? `${formatNumber(p.dailyCap)} emails` : <span className="text-muted-foreground">Not yet published</span>) },
  { label: "Sending domains", cell: (p) => p.sendingDomains },
  ...includedInEveryPlan.map((label) => ({ label, cell: () => yes })),
  { label: "Analytics", cell: (p) => p.analytics },
  { label: "Extra emails", cell: (p) => (p.overageUsdPer1000 === null ? no(overageLabel(p)) : overageLabel(p)) },
  { label: "Dedicated IP", cell: (p) => (p.dedicatedIpUsdPerMonth === null ? no("Not available") : `Add-on: ${dedicatedIpLabel(p)}`) },
];

export function ComparisonTable() {
  return (
    <div role="region" aria-label="Plan comparison" tabIndex={0} className="relative overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[40rem] table-fixed text-left text-sm">
        <caption className="sr-only">Transactional email plans compared</caption>
        <thead className="bg-card">
          <tr>
            <th scope="col" className="sticky left-0 w-36 bg-card p-4">
              <span className="sr-only">Feature</span>
            </th>
            {plans.map((p) => (
              <th key={p.id} scope="col" className="p-4 text-base font-semibold">
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-t align-top">
              <th scope="row" className="sticky left-0 bg-background p-4 font-medium">
                {row.label}
              </th>
              {plans.map((p) => (
                <td key={p.id} className="p-4">
                  {row.cell(p)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
