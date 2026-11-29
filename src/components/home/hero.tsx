import { dict, type Locale } from "@/lib/i18n";
import HeroStage from "@/components/hero-stage";
import LiveAsk from "./live-ask";

/**
 * First viewport — the graphite observatory: the instrument band (scene,
 * promise, service selector) closing on the sky-line, with the working
 * demo panel pulled up over the line onto the page surface. The
 * demonstration is the strongest element (PRD §7).
 */
export default function Hero({ locale }: { locale: Locale }) {
  const t = dict(locale);
  return (
    <>
      <HeroStage locale={locale} />
      <div className="ps-container relative z-10 -mt-2 lg:-mt-36">
        <div className="max-w-[560px]">
          <LiveAsk locale={locale} />
        </div>
        <p className="mt-3 hidden max-w-[560px] text-[13px] text-ps-muted lg:block">{t.home.heroNote}</p>
      </div>
      <div className="h-12" aria-hidden="true" />
    </>
  );
}
