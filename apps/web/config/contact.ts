export const inquiryCategories = [
  { id: "general", label: "General", help: "Questions about AgniPort and what is planned.", email: process.env.NEXT_PUBLIC_CONTACT_EMAIL },
  { id: "technical", label: "Technical", help: "API design, integration and email delivery questions.", email: process.env.NEXT_PUBLIC_TECHNICAL_EMAIL },
  { id: "business", label: "Business", help: "Volume requirements and working together.", email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL },
  { id: "billing", label: "Billing", help: "Plans, overages and dedicated IP requests.", email: process.env.NEXT_PUBLIC_BILLING_EMAIL },
  { id: "security", label: "Security", help: "Report a vulnerability or a security concern.", email: process.env.NEXT_PUBLIC_SECURITY_EMAIL },
] as const;

export type InquiryId = (typeof inquiryCategories)[number]["id"];

/** Category address, falling back to the general one. null when nothing is configured. */
export function emailFor(id: InquiryId): string | null {
  const own = inquiryCategories.find((c) => c.id === id)?.email;
  return own || process.env.NEXT_PUBLIC_CONTACT_EMAIL || null;
}

export const hasPublicEmail = inquiryCategories.some((c) => emailFor(c.id) !== null);
export const hasContactChannel = () => Boolean(process.env.CONTACT_WEBHOOK_URL) || hasPublicEmail;
