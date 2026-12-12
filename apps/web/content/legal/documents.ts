import { formatUsd, getPlan } from "@/config/pricing";
import type { LegalDocument } from "./types";

const lastUpdated = "2026-12-13";
const starter = getPlan("starter");
const scale = getPlan("scale");

export const privacy: LegalDocument = {
  slug: "privacy",
  title: "Privacy Policy",
  description: "How the AgniPort website handles information.",
  lastUpdated,
  reviewed: false,
  sections: [
    { id: "scope", title: "Scope", body: ["This draft covers the AgniPort marketing website at agniport.com. It does not yet cover the AgniPort dashboard or email API."], openItem: "Name the legal entity that operates AgniPort, its address and the person or role responsible for privacy." },
    { id: "information-you-give", title: "Information you give us", body: ["If you use the contact form or email us, we receive what you send: your name, email address, company name if you add it, the inquiry category and your message. We use it to respond to you."], openItem: "Name the service that receives contact submissions, the legal basis for processing and how long messages are kept." },
    { id: "browser-storage", title: "Information stored in your browser", body: ["The website saves your light or dark theme choice in your browser's local storage. It is used only to display the site the way you chose. The website as built includes no analytics or advertising trackers."] },
    { id: "hosting", title: "Hosting and server logs", body: ["The company hosting the website may process technical request data, such as IP address and browser type, to deliver pages and protect the service."], openItem: "Name the hosting provider, where data is processed and its log retention." },
    { id: "your-choices", title: "Your choices", body: ["You can clear the saved theme through your browser settings, and you can ask us about information you have sent us."], openItem: "Set out the rights that apply in the jurisdictions you serve and how to exercise them." },
    { id: "changes", title: "Changes to this policy", body: ["We will update the date at the top of this page when this policy changes."] },
  ],
};

export const terms: LegalDocument = {
  slug: "terms",
  title: "Terms of Service",
  description: "Terms for using the AgniPort website and service.",
  lastUpdated,
  reviewed: false,
  sections: [
    { id: "about-these-terms", title: "About these terms", body: ["This draft applies to the AgniPort website. Terms for the email service will be needed before the service is offered."], openItem: "Name the contracting legal entity and the governing law and courts." },
    { id: "pre-launch", title: "Pre-launch information", body: ["AgniPort V1 has not launched. Features, API examples and prices shown before launch are plans and may change. They are not an offer to sell."], openItem: "Revise this section at launch." },
    { id: "website-use", title: "Using the website", body: ["Do not attempt to disrupt the website, gain unauthorised access to it or use it to break the law."] },
    { id: "acceptable-use", title: "Acceptable use of the service", body: ["An acceptable use policy for sending email has not been finalised."], openItem: "Define prohibited content, consent requirements, spam and abuse handling, and suspension." },
    { id: "liability", title: "Warranties and liability", body: ["These provisions have not been drafted."], openItem: "Counsel to draft warranty disclaimers, limitation of liability and termination." },
  ],
};

export const cookies: LegalDocument = {
  slug: "cookies",
  title: "Cookie Policy",
  description: "Cookies and browser storage used on the AgniPort website.",
  lastUpdated,
  reviewed: false,
  sections: [
    { id: "cookies-we-set", title: "Cookies we set", body: ["The website as built does not set cookies."], openItem: "Confirm after deployment that the host or any added service does not set cookies." },
    { id: "local-storage", title: "Local storage", body: ["One item, named theme, records whether you chose the light, dark or system theme. It stays on your device until you clear it."] },
    { id: "managing-storage", title: "Managing browser storage", body: ["You can delete or block site data in your browser settings. The website still works, but your theme choice may not be remembered."] },
    { id: "changes", title: "Changes", body: ["If analytics or other tools that use cookies are added, this page must be updated first, with consent controls where the law requires them."] },
  ],
};

export const refund: LegalDocument = {
  slug: "refund",
  title: "Refund Policy",
  description: "Refunds for AgniPort subscriptions and add-ons.",
  lastUpdated,
  reviewed: false,
  sections: [
    { id: "current-status", title: "Current status", body: ["AgniPort is in pre-launch and is not selling subscriptions, so no payments are being taken."] },
    { id: "what-will-be-billed", title: "What is planned to be billed", body: [`Planned charges are monthly subscriptions (Starter ${formatUsd(starter.monthlyUsd)}, Scale ${formatUsd(scale.monthlyUsd)}), extra emails and the Scale dedicated IP add-on.`] },
    { id: "refunds", title: "Refunds", body: ["A refund policy has not been decided. It will be published here before any payment is accepted."], openItem: "Decide refund eligibility for subscriptions, overage and dedicated IPs, how cancellation works and any statutory rights that apply." },
  ],
};

export const legalDocuments = [privacy, terms, cookies, refund];
