import { channelArt } from "@/components/illustrations/channels";
import { Section } from "@/components/shared/section";
import { StatusBadge } from "@/components/shared/status-badge";
import { products } from "@/config/products";
import { cn } from "@/lib/cn";

export function Products() {
  return (
    <Section id="products" title="One platform, starting with email" intro="Transactional email is the only channel in V1. The other three are planned and not yet available.">
      <ul className="grid gap-4 md:grid-cols-3">
        {products.map((product) => {
          const Art = channelArt[product.id];
          const lead = product.id === "email";
          return (
            <li
              key={product.id}
              className={cn(
                "group flex min-w-0 flex-col gap-8 rounded-xl border p-6 transition-colors duration-300 hover:border-muted-foreground",
                lead ? "bg-card md:col-span-3 md:grid md:grid-cols-2 md:items-center md:p-10" : "justify-between border-dashed",
              )}
            >
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="type-card">{product.name}</h3>
                  <StatusBadge active={lead}>{product.status}</StatusBadge>
                </div>
                <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">{product.description}</p>
              </div>
              <div aria-hidden className="transition-transform duration-300 ease-premium group-hover:-translate-y-1 motion-reduce:transform-none">
                <Art />
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
