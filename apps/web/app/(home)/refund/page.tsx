import { LegalPage } from "@/components/shared/legal-page";
import { refund } from "@/content/legal/documents";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: refund.title,
  description: refund.description,
  path: "/refund",
  index: refund.reviewed,
});

export default function RefundPage() {
  return <LegalPage doc={refund} />;
}
