import { Logo } from "@/components/logo";
import { companyMenu, developersMenu, legalMenu, productsMenu } from "@/lib/navigation";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/layout/container";
import { NavEntry } from "@/components/layout/nav-item";
import { ThemeSelector } from "@/components/layout/theme-toggle";

export function Footer() {
  return (
    <footer className="border-t">
      <Container className="py-16">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_3fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">{siteConfig.description}</p>
          </div>
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
            {[productsMenu, developersMenu, companyMenu, legalMenu].map((group) => (
              <nav key={group.label} aria-label={group.label}>
                <h2 className="px-2 text-sm font-semibold">{group.label}</h2>
                <ul className="mt-2">
                  {group.items.map((item) => (
                    <li key={item.label}>
                      <NavEntry item={item} className="flex-wrap justify-start gap-x-2 gap-y-1 px-2 py-1.5" />
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-4 border-t pt-8 sm:flex-row sm:items-center sm:justify-between">
          {/* Year is fixed at build time, which is correct for a static page. */}
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} {siteConfig.name}. All rights reserved.</p>
          <ThemeSelector />
        </div>
      </Container>
    </footer>
  );
}
