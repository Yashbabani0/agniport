import { LegalPage } from "@/components/shared/legal-page";
import { cookies } from "@/content/legal/documents";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: cookies.title,
  description: cookies.description,
  path: "/cookies",
  index: cookies.reviewed,
});

export default function CookiesPage() {
  return <LegalPage doc={cookies} />;
}
