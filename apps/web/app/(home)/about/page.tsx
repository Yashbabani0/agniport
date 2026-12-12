import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { byStatus } from "@/config/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "About",
  description: "Why AgniPort is being built: a developer-first way to manage programmable communication, beginning with transactional email.",
  path: "/about",
});

const story = [
  {
    title: "Why we are building it",
    text: "Most applications need to tell people things: confirm an address, reset a password, send a receipt, flag a sign-in. Those messages are part of the product, yet the plumbing behind them often takes more attention than it should.",
  },
  {
    title: "The problem with many providers",
    text: "Each channel tends to bring its own provider, with its own API, credentials, dashboard, delivery reports and bill. Teams end up writing glue code and searching in several places to answer one question: did the message arrive?",
  },
  {
    title: "A developer-first approach",
    text: "We start from the integration. An API should be predictable to call, its failures should be understandable and its delivery events should be easy to act on.",
  },
  {
    title: "Our mission",
    text: "To simplify programmable communication infrastructure, so developers can spend their time on their own product.",
  },
  {
    title: byStatus("Starting with transactional email", "Email first"),
    text: byStatus(
      "V1 focuses only on transactional email: sending, domains, authentication, templates, webhooks, analytics and account management. Doing one channel properly comes before adding more.",
      "AgniPort began with transactional email: sending, domains, authentication, templates, webhooks, analytics and account management.",
    ),
  },
  {
    title: "Where we want to go",
    text: "The long-term aim is one platform for email, SMS, WhatsApp and push notifications. SMS, WhatsApp and App Push are not available today and have no announced dates.",
  },
];

const values = [
  ["Developer experience", "The integration is the product. We judge decisions by what they ask of the person writing the code."],
  ["Transparency", "Say what exists, what is planned and what things cost."],
  ["Reliability", "Messages matter to the people waiting for them, so delivery and its failures deserve care."],
  ["Simplicity", "Fewer concepts to learn, and sensible defaults."],
  ["Continuous improvement", "Ship, listen, and fix what gets in the way."],
] as const;

export default function AboutPage() {
  return (
    <>
      <PageHeader title="Making application messaging simpler to build" intro="AgniPort is communication infrastructure for developers and the businesses they build for." />
      <Container className="py-12">
        {story.map((s) => (
          <Reveal key={s.title}>
            <section className="grid gap-3 border-b py-10 last:border-b-0 md:grid-cols-[1fr_2fr] md:gap-12">
              <h2 className="type-card">{s.title}</h2>
              <p className="type-lead max-w-[65ch] text-muted-foreground">{s.text}</p>
            </section>
          </Reveal>
        ))}
      </Container>
      <Section className="border-t" title="What we value">
        <dl>
          {values.map(([title, text]) => (
            <div key={title} className="grid gap-2 border-t py-6 md:grid-cols-[1fr_2fr] md:gap-12">
              <dt className="text-xl font-semibold tracking-tight">{title}</dt>
              <dd className="max-w-[65ch] leading-relaxed text-muted-foreground">{text}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  );
}
