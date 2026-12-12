import { Mail } from "lucide-react";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/shared/page-header";
import { emailFor, hasContactChannel, hasPublicEmail, inquiryCategories } from "@/config/contact";
import { buildMetadata } from "@/lib/seo";
import { ContactForm } from "./contact-form";

// Not indexed until there is a working way to reach the team.
export const metadata = buildMetadata({
  title: "Contact",
  description: "Contact AgniPort about general, technical, business, billing or security matters.",
  path: "/contact",
  index: hasContactChannel(),
});

export default function ContactPage() {
  const formEnabled = Boolean(process.env.CONTACT_WEBHOOK_URL);
  return (
    <>
      <PageHeader title="Contact AgniPort" intro="General, technical, business, billing and security inquiries." />
      <Container className="grid gap-14 py-16 lg:grid-cols-[1fr_1.4fr]">
        <section aria-labelledby="topics">
          <h2 id="topics" className="type-card mb-4">What to contact us about</h2>
          <ul>
            {inquiryCategories.map((c) => {
              const email = emailFor(c.id);
              return (
                <li key={c.id} className="border-t py-5">
                  <h3 className="font-semibold">{c.label}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{c.help}</p>
                  {email ? (
                    <a href={`mailto:${email}?subject=${encodeURIComponent(`${c.label} inquiry`)}`} className="mt-2 inline-flex items-center gap-2 font-mono text-sm break-all underline underline-offset-4">
                      <Mail aria-hidden className="size-3.5 shrink-0" />
                      {email}
                    </a>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
        <section aria-labelledby="message" className="h-fit rounded-xl border bg-card p-6 sm:p-8">
          <h2 id="message" className="type-card mb-6">
            {formEnabled ? "Send a message" : hasPublicEmail ? "Email us" : "Contact is not open yet"}
          </h2>
          {formEnabled ? (
            <ContactForm />
          ) : (
            <p className="leading-relaxed text-muted-foreground">
              {hasPublicEmail
                ? "The web form is not available yet. Use the email address listed for your topic and it will open in your mail app."
                : "We have not published a contact address yet. It will appear on this page as soon as it is ready."}
            </p>
          )}
        </section>
      </Container>
    </>
  );
}
