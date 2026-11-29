"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Count-up for data figures: eases from the previous value to the new one
 * over ~700ms with an ease-out cubic. Renders the final value immediately
 * under prefers-reduced-motion. Tabular numerals are set by the parent.
 */
export default function CountUp({
  value,
  duration = 700,
  format,
  className,
}: {
  value: number;
  duration?: number;
  format?: (n: number) => string;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  const rafRef = useRef(0);

  useEffect(() => {
    const from = fromRef.current;
    fromRef.current = value;
    if (from === value) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(from + (value - from) * eased);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, duration]);

  const shown = format ? format(display) : String(Math.round(display));
  return <span className={className}>{shown}</span>;
}
