"use client";

import { Menu, X } from "lucide-react";
import * as m from "motion/react-m";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";
import { companyMenu, developersMenu, primaryCta, productsMenu, signIn } from "@/lib/navigation";
import { listItem, listStagger, transition } from "@/lib/motion";
import { cn } from "@/lib/cn";
import { NavEntry } from "./nav-item";

const groups = [productsMenu, developersMenu, companyMenu];

/** Native <dialog>: focus containment, Escape and inert background come from the browser. */
export function MobileNav() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const show = () => {
    dialog.current?.showModal();
    setOpen(true);
  };
  const hide = () => setOpen(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 64rem)");
    const onChange = () => {
      if (!media.matches) return;
      dialog.current?.close();
      setOpen(false);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button type="button" onClick={show} aria-label="Open menu" aria-haspopup="dialog" className="grid size-10 place-items-center rounded-md hover:bg-secondary">
        <Menu aria-hidden className="size-5" />
      </button>
      <dialog
        ref={dialog}
        aria-label="Site navigation"
        onCancel={(e) => {
          e.preventDefault();
          hide();
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-foreground backdrop:bg-transparent"
      >
        <m.div
          className="flex h-full flex-col overflow-y-auto bg-background px-5 pb-8"
          initial={false}
          animate={open ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
          transition={transition}
          onAnimationComplete={() => {
            if (!open) dialog.current?.close();
          }}
        >
          <div className="flex h-16 shrink-0 items-center justify-between">
            <Link href="/" onClick={hide}>
              <Logo />
            </Link>
            <button type="button" onClick={hide} aria-label="Close menu" className="grid size-10 place-items-center rounded-md hover:bg-secondary">
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <m.nav aria-label="Mobile" variants={listStagger} initial={false} animate={open ? "visible" : "hidden"} className="flex-1">
            <m.div variants={listItem} className="border-b py-3">
              <NavEntry item={{ label: "Pricing", href: "/pricing" }} onNavigate={hide} className="text-base" />
            </m.div>
            {groups.map((group) => (
              <m.div key={group.label} variants={listItem} className="border-b py-3">
                <p className="px-3 py-1 text-xs text-muted-foreground">{group.label}</p>
                <ul>
                  {group.items.map((item) => (
                    <li key={item.label}>
                      <NavEntry item={item} onNavigate={hide} className="text-base" />
                    </li>
                  ))}
                </ul>
              </m.div>
            ))}
          </m.nav>
          <div className="mt-6 grid gap-3">
            <Link href={primaryCta.href} onClick={hide} className={buttonVariants()}>
              {primaryCta.label}
            </Link>
            {signIn.href ? (
              <Link href={signIn.href} className={buttonVariants({ variant: "outline" })}>
                {signIn.label}
              </Link>
            ) : (
              <span className={cn(buttonVariants({ variant: "outline" }), "pointer-events-none text-muted-foreground")}>Sign in is coming soon</span>
            )}
          </div>
        </m.div>
      </dialog>
    </div>
  );
}
