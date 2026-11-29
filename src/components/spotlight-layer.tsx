"use client";

import { useEffect } from "react";

/**
 * One page-level pointer listener driving every [data-spotlight] card:
 * sets --spot-x/--spot-y on the card under the pointer so its CSS radial
 * wash follows the cursor. No per-card listeners, no render loop.
 */
export default function SpotlightLayer() {
  useEffect(() => {
    let current: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest?.("[data-spotlight]") as HTMLElement | null;
      if (target !== current) {
        current?.style.removeProperty("--spot-x");
        current?.style.removeProperty("--spot-y");
        current = target;
      }
      if (current) {
        const rect = current.getBoundingClientRect();
        current.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
        current.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
      }
    };
    const onLeave = () => {
      current?.style.removeProperty("--spot-x");
      current?.style.removeProperty("--spot-y");
      current = null;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return null;
}
