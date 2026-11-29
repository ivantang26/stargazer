import Link from "next/link";
import { dict, type Locale } from "@/lib/i18n";
import { StarMark } from "./star-mark";
import MotionToggle from "./motion-toggle";

/**
 * Public footer: the graphite field returns — brand line, four link groups,
 * legal notes, and the motion control (Follow system / Reduce motion), so
 * the shared motion policy is always one click away.
 */
export default function SiteFooter({ locale }: { locale: Locale }) {
  const t = dict(locale);
  const p = (s: string) => `/${locale}${s}`;
  const groups: Array<{ title: string; links: Array<[string, string]> }> = [
    {
      title: t.footer.product,
      links: [
        [t.nav.knowledgeWorkspace, p("/products/knowledge")],
        [t.nav.pricing, p("/pricing")],
        [t.common.tryDemo, p("/demo")],
      ],
    },
    {
      title: t.footer.solutions,
      links: [
        [t.nav.operations, p("/solutions/operations")],
        [t.nav.supportPrep, p("/solutions/support")],
      ],
    },
    {
      title: t.footer.company,
      links: [
        [t.nav.about, p("/about")],
        [t.nav.resources, p("/resources")],
        [t.nav.contact, p("/contact")],
      ],
    },
    {
      title: t.footer.legal,
      links: [
        [t.nav.security, p("/security")],
        [t.nav.privacy, p("/privacy")],
        [t.nav.terms, p("/terms")],
      ],
    },
  ];
  return (
    <footer className="night mt-16">
      <div className="sky-line" />
      <div className="ps-container py-14">
        <div className="grid gap-10 md:grid-cols-[1.5fr_repeat(4,1fr)]">
          <div>
            <Link
              href={p("/")}
              className="display-md flex items-center gap-2.5 text-[16px] text-[color:var(--night-ink)]"
            >
              <StarMark draw className="h-6 w-6 text-[color:var(--night-accent)]" />
              Stargazer
            </Link>
            <p className="mt-3 max-w-[32ch] text-[14px] leading-relaxed text-[color:var(--night-soft)]">
              {t.footer.tagline}
            </p>
          </div>
          {groups.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h3 className="text-[13px] font-semibold text-[color:var(--night-ink)]">{g.title}</h3>
              <ul className="mt-3 space-y-2">
                {g.links.map(([label, href]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-[14px] text-[color:var(--night-soft)] transition hover:text-[color:var(--night-ink)]"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-5 border-t border-[color:var(--night-faint)] pt-6 text-[13px] leading-relaxed text-[color:var(--night-soft)] md:flex-row md:items-start md:justify-between">
          <div className="space-y-1.5">
            <p>© 2026 Stargazer. {t.footer.rights}</p>
            <p>{t.footer.statusLine}</p>
            <p>{t.footer.entityNote}</p>
            <p>{t.footer.photoCredit}</p>
          </div>
          <MotionToggle
            label={t.common.motion}
            followSystem={t.common.followSystem}
            reduceMotion={t.common.reduceMotion}
            className="shrink-0 self-start"
          />
        </div>
      </div>
    </footer>
  );
}
