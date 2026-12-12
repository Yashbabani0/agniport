import { products } from "@/config/products";
import { isLaunched, siteConfig } from "@/config/site";

export interface NavItem {
  label: string;
  /** null means the destination does not exist yet; it renders as text, never as a link. */
  href: string | null;
  note?: string;
}

export interface NavGroup {
  label: string;
  items: readonly NavItem[];
}

const external = (label: string, url: string | null): NavItem =>
  isLaunched && url ? { label, href: url } : { label, href: null, note: "Coming Soon" };

export const productsMenu: NavGroup = {
  label: "Products",
  items: products.map((p) => ({
    label: p.menuName,
    href: p.id === "email" ? "/#email-features" : null,
    note: p.menuStatus,
  })),
};

export const developersMenu: NavGroup = {
  label: "Developers",
  items: [
    { label: "Documentation", href: siteConfig.docsUrl },
    external("API Reference", siteConfig.apiReferenceUrl),
    { label: "Changelog", href: "/changelog" },
  ],
};

export const companyMenu: NavGroup = {
  label: "Company",
  items: [
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
};

export const legalMenu: NavGroup = {
  label: "Legal",
  items: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Cookie Policy", href: "/cookies" },
    { label: "Refund Policy", href: "/refund" },
  ],
};

export const signIn: NavItem = external("Sign in", siteConfig.dashboardUrl);

export const primaryCta: { label: string; href: string } = isLaunched
  ? { label: "Get started", href: siteConfig.signUpUrl }
  : { label: "View launch pricing", href: "/pricing" };
