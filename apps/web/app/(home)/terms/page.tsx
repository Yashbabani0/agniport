import { LegalPage } from "@/components/shared/legal-page";
import { terms } from "@/content/legal/documents";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: terms.title,
  description: terms.description,
  path: "/terms",
  index: terms.reviewed,
});

export default function TermsPage() {
  return <LegalPage doc={terms} />;
}
