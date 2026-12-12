import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { entries, type ChangeKind } from "@/content/changelog/entries";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Changelog",
  description: "Development announcements and release notes for AgniPort's developer communication platform.",
  path: "/changelog",
});

const headings: Record<ChangeKind, string> = {
  announcement: "Announcements",
  feature: "New features",
  improvement: "Improvements",
  fix: "Bug fixes",
};
const kinds = Object.keys(headings) as ChangeKind[];
const formatDate = (iso: string) => new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

export default function ChangelogPage() {
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHeader title="Changelog" intro="Announcements and releases, newest first." />
      <Container className="py-16">
        <ol>
          {sorted.map((entry) => (
            <li key={entry.slug} id={entry.slug} className="grid gap-4 md:grid-cols-[14rem_1fr] md:gap-10">
              <div className="text-sm text-muted-foreground">
                <time dateTime={entry.date}>{formatDate(entry.date)}</time>
                {entry.version ? (
                  <span className="ml-3 md:mt-2 md:ml-0 md:block">
                    <StatusBadge>{entry.version}</StatusBadge>
                  </span>
                ) : null}
              </div>
              <article className="relative border-l pb-14 pl-7">
                <span aria-hidden className="absolute top-1.5 -left-[5px] size-2.5 rounded-sm bg-brand-red" />
                <h2 className="type-card">{entry.title}</h2>
                <p className="mt-3 max-w-[65ch] leading-relaxed text-muted-foreground">{entry.description}</p>
                {kinds.map((kind) => {
                  const items = entry.changes.filter((c) => c.kind === kind);
                  return items.length ? (
                    <div key={kind} className="mt-6">
                      <h3 className="text-sm font-semibold">{headings[kind]}</h3>
                      <ul className="mt-2 max-w-[65ch] list-disc space-y-2 pl-5 leading-relaxed">
                        {items.map((item) => (
                          <li key={item.text}>{item.text}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null;
                })}
              </article>
            </li>
          ))}
        </ol>
      </Container>
    </>
  );
}
