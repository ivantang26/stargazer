"use client";

import { useEffect, useRef, useState } from "react";
import { motionLevel, subscribeMotion } from "@/lib/motion-store";

/**
 * Short text scramble accent (technique 1): a mono datum decodes once from
 * instrument glyphs as it enters the viewport — machine truth materializing.
 * Strictly for short labels (the guard keeps prose out); prose never types
 * itself in. Runs on the shared motion policy: reduced mode renders the
 * final text immediately and stops a run in progress.
 */
const CHARSET = "·+×◦NGSK0123456789";
const MAX_LEN = 48;

export default function Scramble({
  text,
  className,
  duration = 680,
}: {
  text: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [shown, setShown] = useState(text);
  const rafRef = useRef(0);
  const startedRef = useRef(false);

  useEffect(() => {
    const node = ref.current;
    setShown(text);
    startedRef.current = false;
    if (!node || !text || text.length > MAX_LEN) return;
    let entered = false;

    const run = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      // One shared policy for every timer: reduced renders the truth at once.
      if (motionLevel() === "reduced") {
        setShown(text);
        return;
      }
      const start = performance.now();
      const unsubscribe = subscribeMotion(() => {
        if (motionLevel() === "reduced") {
          cancelAnimationFrame(rafRef.current);
          setShown(text);
        }
      });
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const settled = Math.floor(text.length * t);
        const rest = text
          .slice(settled)
          .split("")
          .map((c) => (c === " " || c === "·" ? c : CHARSET[Math.floor(Math.random() * CHARSET.length)]))
          .join("");
        setShown(text.slice(0, settled) + rest);
        if (t < 1 && motionLevel() === "full") {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          setShown(text);
          unsubscribe();
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    };

    if (!("IntersectionObserver" in window)) {
      run();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !entered) {
          entered = true;
          run();
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(node);
    return () => {
      io.disconnect();
      cancelAnimationFrame(rafRef.current);
    };
  }, [text, duration]);

  return (
    <span ref={ref} className={className}>
      {shown}
    </span>
  );
}
