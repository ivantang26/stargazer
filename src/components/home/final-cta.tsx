import Link from "next/link";
import { dict, type Locale } from "@/lib/i18n";
import { StarField } from "@/components/star-field";

/**
 * Closing band: the graphite field returns, full bleed — stationary grid,
 * one aurora field, the survey marks — one line, one sentence, the same two
 * actions. Static decoration; the WebGL hero is the only canvas on the site.
 */
export default function FinalCta({ locale }: { locale: Locale }) {
  const t = dict(locale);
  return (
    <section className="night relative overflow-hidden">
      <div className="g-grid pointer-events-none absolute inset-0" />
      <div className="g-aurora pointer-events-none absolute inset-0 opacity-80" />
      <StarField className="pointer-events-none absolute inset-0 h-full w-full text-[color:var(--night-ink)] opacity-60" />
      <div
        className="ps-container relative flex flex-col gap-8 py-16 md:flex-row md:items-end md:justify-between md:py-20"
        data-reveal
      >
        <div>
          <h2 className="display text-3xl leading-[1.1] text-[color:var(--night-ink)] md:text-4xl">{t.home.ctaTitle}</h2>
          <p className="mt-3 max-w-[44ch] text-[16px] leading-relaxed text-[color:var(--night-soft)]">{t.home.ctaBody}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={`/${locale}/signup`} className="ps-action">
            {t.common.startTrial}
          </Link>
          <Link href={`/${locale}/demo`} className="ps-secondary ps-secondary--night">
            {t.common.tryDemo}
          </Link>
        </div>
      </div>
    </section>
  );
}
