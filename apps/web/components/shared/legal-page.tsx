import { Container } from "@/components/layout/container";
import type { LegalDocument } from "@/content/legal/types";
import { PageHeader } from "./page-header";

export function LegalPage({ doc }: { doc: LegalDocument }) {
  const date = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${doc.lastUpdated}T00:00:00Z`));
  return (
    <>
      <PageHeader title={doc.title} intro={<>Last updated <time dateTime={doc.lastUpdated}>{date}</time></>} />
      <Container className="grid gap-12 py-14 lg:grid-cols-[15rem_1fr]">
        <nav aria-label="Table of contents" className="h-fit lg:sticky lg:top-24">
          <h2 className="text-sm font-semibold">On this page</h2>
          <ol className="mt-3 space-y-2 text-sm">
            {doc.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-muted-foreground hover:text-foreground">
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="max-w-[68ch] min-w-0">
          {doc.reviewed ? null : (
            <p className="mb-10 rounded-lg border border-brand-flame p-4 text-sm leading-relaxed">
              <strong>Draft awaiting review.</strong> This text has not been approved by the owner or legal counsel and should not be relied on.
            </p>
          )}
          {doc.sections.map((s) => (
            <section key={s.id} id={s.id} className="mb-12">
              <h2 className="text-2xl font-semibold tracking-tight">{s.title}</h2>
              {s.body.map((p) => (
                <p key={p} className="mt-4 leading-7">
                  {p}
                </p>
              ))}
              {!doc.reviewed && s.openItem ? <p className="mt-4 border-l-2 border-brand-flame pl-4 text-sm leading-6 text-muted-foreground">To be confirmed: {s.openItem}</p> : null}
            </section>
          ))}
        </article>
      </Container>
    </>
  );
}
