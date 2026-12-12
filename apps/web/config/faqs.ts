import { formatNumber, formatUsd, getPlan } from "./pricing";
import { byStatus, siteConfig } from "./site";

export interface Faq {
  question: string;
  answer: string;
}

const free = getPlan("free");
const starter = getPlan("starter");
const scale = getPlan("scale");

const overage: Faq = {
  question: "What happens when I exceed my email allowance?",
  answer: `On Free, you need to upgrade to continue sending; Free also has a daily cap of ${free.dailyCap} emails. On Starter and Scale, extra emails cost ${formatUsd(starter.overageUsdPer1000 ?? 0)} per 1,000.`,
};

const ownDomain: Faq = {
  question: "Can I use my own sending domain?",
  answer: `${byStatus("Yes, sending domain management is planned for V1.", "Yes.")} Free includes ${free.sendingDomains} sending domain, Starter ${starter.sendingDomains} and Scale ${scale.sendingDomains}.`,
};

export const homeFaqs: readonly Faq[] = [
  {
    question: "What is AgniPort?",
    answer:
      "AgniPort is developer-first communication infrastructure: APIs for sending and managing the messages your application needs to deliver. It starts with transactional email.",
  },
  {
    question: "When will AgniPort launch?",
    answer: byStatus(
      "A launch date has not been announced. Updates will be posted on the changelog.",
      "AgniPort V1 is available now. Updates are posted on the changelog.",
    ),
  },
  {
    question: "Which communication channels will be available in V1?",
    answer: "Transactional email only. SMS, WhatsApp and App Push are planned but are not part of V1.",
  },
  {
    question: byStatus("Will there be a free plan?", "Is there a free plan?"),
    answer: `${byStatus("Yes. The planned Free plan", "Yes. The Free plan")} costs ${formatUsd(free.monthlyUsd)} per month and includes ${formatNumber(free.emailsPerMonth)} emails a month, up to ${free.dailyCap} a day.`,
  },
  ownDomain,
  overage,
  {
    question: "When will SMS, WhatsApp and App Push become available?",
    answer: "They are marked Coming Soon and no dates have been announced.",
  },
];

export const pricingFaqs: readonly Faq[] = [
  {
    question: "Are these prices final?",
    answer: byStatus(
      `They are planned launch pricing for AgniPort ${siteConfig.version.toUpperCase()}, shown before the product is available. Nothing can be bought yet.`,
      "These are the current prices, in US dollars, billed monthly.",
    ),
  },
  overage,
  {
    question: "What does every plan include?",
    answer: "The email API, email templates and delivery webhooks.",
  },
  ownDomain,
  {
    question: "Can I get a dedicated IP?",
    answer: `Only on Scale, as a paid add-on at ${formatUsd(scale.dedicatedIpUsdPerMonth ?? 0)} per IP per month. It is provided on request.`,
  },
  {
    question: "Is there pricing for SMS, WhatsApp or App Push?",
    answer: "Not yet. Transactional email is the only product with pricing.",
  },
];
