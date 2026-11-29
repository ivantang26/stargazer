"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { SPRING } from "@/lib/motion-tokens";

/**
 * Primary navigation links with the dynamic route pill (technique 9): the
 * indicator behind the current page is driven by the actual route state
 * (`usePathname`), never by hover memory, and springs between entries.
 * Real links carry the keyboard focus ring; the pill is aria-hidden
 * decoration that also follows focus-within via CSS.
 */
export default function NavLinks({ links }: { links: Array<[string, string]> }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === pathname || (href.split("/").length > 2 && pathname?.startsWith(`${href}/`));
  const activeIndex = links.findIndex(([href]) => isActive(href));

  return (
    <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
      {links.map(([label, href], i) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(href) ? "page" : undefined}
          className={`relative rounded-[var(--r-sm)] px-3 py-2 text-[14.5px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ps-accent ${
            isActive(href) ? "text-ps-ink" : "text-ps-muted hover:text-ps-ink"
          }`}
        >
          {i === activeIndex && (
            <motion.span
              layoutId="nav-route-pill"
              aria-hidden="true"
              transition={SPRING}
              className="absolute inset-0 rounded-[var(--r-sm)] border border-ps-line bg-ps-raised"
            />
          )}
          <span className="relative">{label}</span>
        </Link>
      ))}
    </nav>
  );
}
