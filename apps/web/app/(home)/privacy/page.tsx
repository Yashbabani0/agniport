import { LegalPage } from "@/components/shared/legal-page";
import { privacy } from "@/content/legal/documents";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: privacy.title,
  description: privacy.description,
  path: "/privacy",
  index: privacy.reviewed,
});

export default function PrivacyPage() {
  return <LegalPage doc={privacy} />;
}
