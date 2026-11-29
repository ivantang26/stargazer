"use client";

import Link from "next/link";
import { List } from "@phosphor-icons/react/dist/ssr";
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetClose } from "@/components/ui/sheet";
import LocaleSwitch from "./locale-switch";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Mobile navigation as a shadcn Sheet (Radix Dialog): focus-trapped,
 * Escape-closable, scroll-locked — replacing the former details/summary menu.
 */
export default function MobileNav({
  links,
  menuLabel,
  locale,
}: {
  links: Array<[string, string]>;
  menuLabel: string;
  locale: Locale;
}) {
  return (
    <Sheet>
      <SheetTrigger
        className="flex h-9 w-9 items-center justify-center rounded-[var(--r-sm)] border border-[color:var(--night-faint)] text-[color:var(--night-ink)] transition hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--night-accent)] lg:hidden"
        aria-label={menuLabel}
      >
        <List size={18} weight="bold" />
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>{menuLabel}</SheetTitle>
          <SheetDescription>Stargazer</SheetDescription>
        </SheetHeader>
        <nav className="flex flex-col px-3" aria-label="Mobile">
          {links.map(([label, href]) => (
            <SheetClose asChild key={href}>
              <Link
                href={href}
                className={cn(
                  "flex min-h-11 items-center rounded-[var(--r-sm)] px-3 text-[15px] text-[color:var(--night-ink)]",
                  "transition hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--night-accent)]",
                )}
              >
                {label}
              </Link>
            </SheetClose>
          ))}
        </nav>
        <div className="mt-auto border-t border-[color:var(--night-faint)] px-5 py-4">
          <LocaleSwitch locale={locale} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
