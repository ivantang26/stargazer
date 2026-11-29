import { UploadSimple, ChatCircleText, MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import { dict, type Locale } from "@/lib/i18n";
import Scramble from "@/components/scramble";

/** Three steps as one night's observations: ruled entries in sequence. */
export default function HowItWorks({ locale }: { locale: Locale }) {
  const t = dict(locale);
  const icons = [UploadSimple, ChatCircleText, MagnifyingGlass];
  return (
    <section className="border-b border-ps-line bg-ps-surface" id="how">
      <div className="ps-container py-16 md:py-20">
        <div data-reveal>
          <p className="g-eyebrow" aria-hidden="true">
            <Scramble text={`01 · ${t.home.howTitle}`} />
          </p>
          <h2 className="display-md mt-3 text-2xl text-ps-ink md:text-3xl">
            {t.home.howTitle}
          </h2>
        </div>
        <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-0">
          {t.home.howSteps.map((step, i) => {
            const Icon = icons[i];
            return (
              <li
                key={step.title}
                className="relative md:pr-10 md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:border-ps-line md:[&:not(:first-child)]:pl-10"
                data-reveal
                style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}
              >
                <div className="flex items-center gap-3 border-t border-ps-line-strong pt-4">
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ps-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="h-px flex-1 bg-ps-line" aria-hidden="true" />
                  <span className="flex h-9 w-9 items-center justify-center rounded-[var(--r-sm)] bg-ps-accent-soft text-ps-accent">
                    <Icon size={18} weight="regular" />
                  </span>
                </div>
                <h3 className="mt-5 text-[17px] font-semibold text-ps-ink">{step.title}</h3>
                <p className="mt-2 max-w-[38ch] text-[15px] leading-relaxed text-ps-muted">{step.body}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
