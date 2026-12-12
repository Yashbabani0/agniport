import Link from "next/link";
import { Logo } from "@/components/logo";
import { ButtonLink } from "@/components/ui/button";
import { companyMenu, developersMenu, primaryCta, productsMenu, signIn } from "@/lib/navigation";
import { Container } from "./container";
import { MobileNav } from "./mobile-nav";
import { NavMenu } from "./nav-menu";
import { ThemeToggle } from "./theme-toggle";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-sm">
      <Container className="flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link href="/" aria-label="AgniPort home" className="rounded-sm">
            <Logo />
          </Link>
          <nav aria-label="Main" className="hidden items-center lg:flex">
            <NavMenu group={productsMenu} />
            <Link href="/pricing" className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground">
              Pricing
            </Link>
            <NavMenu group={developersMenu} />
            <NavMenu group={companyMenu} />
          </nav>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          {signIn.href ? (
            <ButtonLink href={signIn.href} variant="ghost" size="sm" className="hidden lg:inline-flex">
              {signIn.label}
            </ButtonLink>
          ) : (
            <span className="hidden px-3 text-sm text-muted-foreground lg:inline">Sign in soon</span>
          )}
          <ButtonLink href={primaryCta.href} size="sm" className="hidden sm:inline-flex">
            {primaryCta.label}
          </ButtonLink>
          <MobileNav />
        </div>
      </Container>
    </header>
  );
}
