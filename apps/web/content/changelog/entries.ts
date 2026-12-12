export type ChangeKind = "announcement" | "feature" | "improvement" | "fix";

export interface ChangelogEntry {
  slug: string;
  /** ISO date the entry is published. Never backdate. */
  date: string;
  version?: string;
  title: string;
  description: string;
  changes: { kind: ChangeKind; text: string }[];
}

export const entries: readonly ChangelogEntry[] = [
  {
    slug: "preparing-for-v1",
    date: "2026-12-13",
    title: "AgniPort is preparing for V1",
    description: "We are building AgniPort, communication infrastructure for developers. The first version focuses on transactional email.",
    changes: [
      { kind: "announcement", text: "V1 is planned to include a transactional email API, templates, delivery webhooks, sending domains, email authentication, analytics, API keys, delivery monitoring and organization accounts." },
      { kind: "announcement", text: "SMS, WhatsApp and App Push are planned for later and have no announced dates." },
    ],
  },
];
