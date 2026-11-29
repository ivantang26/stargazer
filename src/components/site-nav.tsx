import Link from "next/link";
import { dict, type Locale } from "@/lib/i18n";
import { currentUser } from "@/lib/auth";
import LocaleSwitch from "./locale-switch";
import { StarMark } from "./star-mark";
import MobileNav from "./mobile-nav";
import NavLinks from "./nav-links";

/**
 * Public masthead: glassmorphism over the graphite field (technique 2) —
 * translucent charcoal + blur, hairline border, and the route pill behind
 * the current page (NavLinks, technique 9). Real links throughout.
 */
export default async function SiteNav({ locale }: { locale: Locale }) {
  const t = dict(locale);
  const user = await currentUser();
  const p = (s: string) => `/${locale}${s}`;
  const links: Array<[string, string]> = [
    [t.nav.product, p("/products/knowledge")],
    [t.nav.solutions, p("/solutions/operations")],
    [t.nav.pricing, p("/pricing")],
    [t.nav.resources, p("/resources")],
    [t.nav.about, p("/about")],
  ];
  const account: [string, string] = user?.emailVerified
    ? [t.app.sidebar.dashboard, "/app"]
    : [t.common.signIn, p("/signin")];

  return (
    <header className="ps-nav-glass sticky top-0 z-30 border-b border-[color:var(--glass-border)]">
      <div className="ps-container flex h-16 items-center gap-8">
        <Link
          href={p("/")}
          className="display-md flex items-center gap-2.5 text-[16px] text-[color:var(--night-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ps-accent"
        >
          <StarMark draw className="h-6 w-6 text-[color:var(--night-accent)]" />
          Stargazer
        </Link>
        <NavLinks links={links} />
        <div className="ml-auto flex items-center gap-4">
          <span className="hidden sm:inline">
            <LocaleSwitch locale={locale} />
          </span>
          <Link href={account[1]} className="ps-link hidden sm:inline">
            {account[0]}
          </Link>
          <Link href={p("/demo")} className="ps-action !py-2 !text-[14px]">
            {t.common.tryDemo}
          </Link>
          <MobileNav links={[...links, account]} menuLabel={t.nav.menu} locale={locale} />
        </div>
      </div>
    </header>
  );
}
