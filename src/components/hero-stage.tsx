"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { dict, type Locale } from "@/lib/i18n";
import { SPRING } from "@/lib/motion-tokens";
import HeroCanvas from "./hero-canvas";
import { StarMark } from "./star-mark";

/**
 * The hero band, as one client composition: the WebGL scene layer (behind,
 * client-only via HeroCanvas), the approved copy (semantic HTML, server-
 * rendered, visible without script), and the service selector — a real ARIA
 * tablist whose actual selection state drives both the readable service
 * panel below and the highlighted satellite in the scene. Without the 3D
 * scene everything here still works: the selector is plain HTML.
 */
export default function HeroStage({ locale }: { locale: Locale }) {
  const t = dict(locale);
  const zh = locale === "zh-hant";
  const [selected, setSelected] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Approved copy only: the four workspace capabilities, each mapped to an
  // orbit slot and to the page that documents it.
  const services = [
    { ...t.home.featCite, href: `/${locale}/products/knowledge` },
    { ...t.home.featVersions, href: `/${locale}/products/knowledge` },
    { ...t.home.featBilingual, href: `/${locale}/demo` },
    { ...t.home.featHonest, href: `/${locale}/solutions/operations` },
  ];
  const active = services[selected];

  // Staggered type arrival: words for English, characters for 繁體中文.
  const units = zh ? Array.from(t.home.headline) : t.home.headline.split(" ");

  const onKeyDown = (e: React.KeyboardEvent) => {
    const n = services.length;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (selected + 1) % n;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (selected - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    if (next !== null) {
      e.preventDefault();
      setSelected(next);
      tabRefs.current[next]?.focus();
    }
  };

  return (
    <section className="night relative overflow-hidden">
      <HeroCanvas selected={selected} />

      <div className="ps-container relative z-10 pb-10 pt-12 md:pt-16 lg:pb-44">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
          <div>
            {/* The market badge: a small, honest chip with an ice datum */}
            <p className="rise inline-flex items-center gap-2.5 rounded-full border border-[color:var(--night-faint)] bg-[color:var(--glass-bg)] px-3.5 py-1.5 text-[12.5px] text-[color:var(--night-soft)]" style={{ ["--rise-delay" as string]: "0ms" }}>
              <span className="g-service-dot g-service-dot--ice" aria-hidden="true" />
              {t.home.badge}
            </p>
            <h1
              className="display mt-6 max-w-[15em] text-4xl leading-[1.07] text-[color:var(--night-ink)] md:text-5xl lg:text-[46px] xl:text-[50px]"
              aria-label={t.home.headline}
            >
              {units.map((unit, i) => (
                <span key={`${unit}-${i}`} aria-hidden="true" className="word" style={{ ["--w" as string]: Math.min(i, 9) }}>
                  {unit}
                </span>
              )).reduce<React.ReactNode[]>((acc, el, i) => {
                if (!zh && i < units.length - 1) acc.push(el, " ");
                else acc.push(el);
                return acc;
              }, [])}
            </h1>
            <p
              className="rise mt-5 max-w-[46ch] text-[17px] leading-relaxed text-[color:var(--night-soft)] md:text-lg"
              style={{ ["--rise-delay" as string]: "220ms" }}
            >
              {t.home.heroSub}
            </p>
            <div className="rise mt-8 flex flex-wrap items-center gap-3" style={{ ["--rise-delay" as string]: "360ms" }}>
              <Link href={`/${locale}/demo`} className="ps-action">
                {t.common.tryDemo}
              </Link>
              <Link href={`/${locale}/signup`} className="ps-secondary ps-secondary--night">
                {t.common.startTrial}
              </Link>
            </div>
          </div>
          {/* Right column: the instrument's airspace on desktop; the demo
              panel below straddles the sky-line on large screens. */}
          <div className="hidden lg:block" aria-hidden="true" />
        </div>

        {/* Service selector: real tabs (roving tabindex, arrow keys), pill
            driven by the actual selection, mirrored by the scene's satellite. */}
        <div className="rise mt-12 lg:mt-16" style={{ ["--rise-delay" as string]: "440ms" }}>
          <div
            role="tablist"
            aria-label={t.home.servicesLabel}
            className="g-service-tabs"
            onKeyDown={onKeyDown}
          >
            {services.map((service, i) => (
              <button
                key={service.title}
                ref={(node) => { tabRefs.current[i] = node; }}
                id={`service-tab-${i}`}
                role="tab"
                aria-selected={i === selected}
                aria-controls="service-panel"
                tabIndex={i === selected ? 0 : -1}
                onClick={() => setSelected(i)}
                className="g-service-tab"
              >
                {i === selected && (
                  <motion.span layoutId={`service-pill-${locale}`} aria-hidden="true" transition={SPRING} className="g-service-pill" />
                )}
                <span className="g-service-dot" aria-hidden="true" />
                <span className="relative">{service.title}</span>
              </button>
            ))}
          </div>

          <div className="g-glass mt-4" id="service-panel" role="tabpanel" aria-labelledby={`service-tab-${selected}`}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selected}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:gap-8 md:p-6"
              >
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ps-accent" aria-hidden="true">
                  {String(selected + 1).padStart(2, "0")}
                </p>
                <div className="min-w-0 flex-1">
                  <h2 className="display-md text-[17px] text-ps-ink">{active.title}</h2>
                  <p className="mt-1.5 max-w-[60ch] text-[14.5px] leading-relaxed text-ps-muted">{active.body}</p>
                </div>
                <Link
                  href={active.href}
                  className="inline-flex shrink-0 items-center gap-2 text-[14px] font-medium text-ps-accent transition hover:text-[color:var(--accent-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ps-accent"
                >
                  {t.common.learnMore}
                  <StarMark className="h-3.5 w-3.5" />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* The demonstration is the strongest element (PRD §7): the working
            demo panel, seated below the band — hero.tsx pulls it up over the
            sky-line with a negative top margin. */}
      </div>
      <div className="sky-line relative z-0" />
    </section>
  );
}
