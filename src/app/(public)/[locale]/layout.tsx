import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, htmlLang, type Locale } from "@/lib/i18n";
import SiteNav from "@/components/site-nav";
import SiteFooter from "@/components/site-footer";
import Reveal from "@/components/home/reveal";
import SpotlightLayer from "@/components/spotlight-layer";
import MotionProvider from "@/components/motion-provider";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@/app/globals.css";

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "zh-hant" }];
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  return { title: "Stargazer", description: "Answers from your business documents, with sources." };
}

/**
 * The shared motion policy, set before first paint: the inline bootstrap
 * mirrors the visitor's stored choice (and the OS setting) onto
 * <html data-motion>, so a "Reduce" choice never flashes entrance
 * animations. MotionProvider teaches Motion the same policy; the WebGL
 * scene and timers read the same store (src/lib/motion-store.ts).
 */
const MOTION_BOOTSTRAP = `(function(){try{var d=document.documentElement,m=null;try{m=localStorage.getItem("stargazer.motion")}catch(e){}var r=m==="reduced"||!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);d.dataset.motion=r?"reduced":"full";d.dataset.visible=document.hidden?"false":"true"}catch(e){}})();`;

export default async function PublicLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale as Locale;
  return (
    <html lang={htmlLang(locale)} className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="public-site flex min-h-[100dvh] flex-col">
        <script dangerouslySetInnerHTML={{ __html: MOTION_BOOTSTRAP }} />
        <MotionProvider>
          <SiteNav locale={locale} />
          <main className="flex-1">
            <Reveal />
            <SpotlightLayer />
            {children}
          </main>
          <SiteFooter locale={locale} />
        </MotionProvider>
      {/* impeccable-live-start */}
<script src="http://localhost:8400/live.js?token=ea70058b-c431-4d21-a219-ee1d469c4030"></script>
{/* impeccable-live-end */}
</body>
    </html>
  );
}
