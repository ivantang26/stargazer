"use client";

import { Component, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motionLevel, subscribeMotion } from "@/lib/motion-store";
import type { SceneTier } from "./hero-scene";
import ScenePoster from "./scene-poster";

/**
 * Client-only boundary for the Hero scene (Next.js: dynamic import with
 * ssr:false lives inside this Client Component, never in a server parent).
 *
 * The wrapper owns the whole scene lifecycle as one small state machine:
 *
 *   mount      → poster (the matching static composition, never a blank box)
 *   visible    → mount scene, start the visible-time loading clock
 *   ready      → crossfade poster out, scene renders
 *   timeout    → static poster permanently; late loading results ignored
 *   failure    → renderer/context-loss/module error → static poster, scene
 *                unmounted (owned GPU resources disposed)
 *   reduced    → shared motion policy → static poster at any point
 *   offscreen  → scene stays mounted, frameloop "never" (zero GPU work)
 */

// Budget: if the scene has not produced its first frame within 4s of the
// hero becoming visible, the poster is the answer for this visit.
const LOAD_TIMEOUT_MS = 4000;

const HeroScene = dynamic(() => import("./hero-scene"), { ssr: false, loading: () => null });

/**
 * Catches render-time failures inside the Canvas (WebGL context creation
 * throwing on blocked or software GL, module edge cases) and reports them
 * to the fallback state machine instead of taking the page down.
 */
class SceneErrorBoundary extends Component<
  { onFail: () => void; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function detectTier(): SceneTier {
  if (typeof navigator === "undefined") return "medium";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  if (cores >= 8 && memory >= 8 && dpr <= 2.5) return "high";
  if (cores >= 4) return "medium";
  return "low";
}

export default function HeroCanvas({
  className = "",
  selected = 0,
}: {
  className?: string;
  selected?: number;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [tier, setTier] = useState<SceneTier>("medium");
  const [inView, setInView] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const [mounted, setMounted] = useState(false); // scene chunk requested
  const [ready, setReady] = useState(false); // first frame produced
  const [staticForever, setStaticForever] = useState(false); // terminal fallback
  const readyRef = useRef(false);
  const terminalRef = useRef(false);

  // Quality tier: detected once on mount (SSR default "medium" is safe).
  useEffect(() => {
    setTier(detectTier());
    setDocumentVisible(!document.hidden);
    const onVisibility = () => setDocumentVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Offscreen hero: pause only the scene (other sections continue normally).
  useEffect(() => {
    const host = hostRef.current;
    if (!host || !("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { rootMargin: "120px 0px", threshold: 0.01 },
    );
    io.observe(host);
    return () => io.disconnect();
  }, []);

  const goStatic = () => {
    terminalRef.current = true;
    setStaticForever(true);
    setMounted(false);
    setReady(false);
  };

  // The shared motion policy: reduced → the poster, at any point in the
  // lifecycle, including after the scene already rendered.
  useEffect(
    () =>
      subscribeMotion(() => {
        if (motionLevel() === "reduced") goStatic();
      }),
    [],
  );

  // Mount-on-first-visible + the visible-time loading clock.
  useEffect(() => {
    if (!inView || terminalRef.current) return;
    setMounted(true);
    const timer = window.setTimeout(() => {
      if (!readyRef.current) {
        // Timeout: ignore late loading results from here on.
        goStatic();
      }
    }, LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [inView]);

  const onReady = () => {
    if (terminalRef.current) return; // late result after timeout — ignored
    readyRef.current = true;
    setReady(true);
  };

  const onFail = () => {
    if (terminalRef.current) return; // already static; nothing to do
    goStatic();
  };

  return (
    <div ref={hostRef} className={`g-hero-canvas absolute inset-0 ${className}`} aria-hidden="true">
      {/* Layered field: stationary grid + aurora sit under everything */}
      <div className="g-grid pointer-events-none absolute inset-0" />
      <div className="g-aurora g-aurora--drift pointer-events-none absolute inset-0" />
      <div className="hero-dots pointer-events-none absolute inset-0 opacity-60" />

      {/* The matching static poster — placeholder, fallback, and the whole
          story under reduced motion or failed/absent WebGL. */}
      <ScenePoster
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
        selected={selected}
      />

      {mounted && !staticForever && (
        <SceneErrorBoundary onFail={onFail}>
          <HeroScene
            selected={selected}
            tier={tier}
            visible={inView && documentVisible}
            onReady={onReady}
            onFail={onFail}
          />
        </SceneErrorBoundary>
      )}
    </div>
  );
}
