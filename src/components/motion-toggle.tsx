"use client";

import { useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { motionMode, setMotionMode, subscribeMotion, type MotionMode } from "@/lib/motion-store";
import { usePathname } from "next/navigation";
import { SPRING } from "@/lib/motion-tokens";

/**
 * The motion control (PRD: "Follow system and Reduce motion controls"): a
 * two-option segmented switch with a sliding pill. The choice is the
 * visitor's, stored by the motion store and honored by CSS, Motion, the
 * WebGL scene and timers alike. Hidden from the accessibility tree as a
 * group with real buttons, each aria-pressed.
 */
export default function MotionToggle({
  label,
  followSystem,
  reduceMotion,
  className = "",
}: {
  label: string;
  followSystem: string;
  reduceMotion: string;
  className?: string;
}) {
  const mode = useSyncExternalStore(subscribeMotion, motionMode, () => "system" as MotionMode);
  const pathname = usePathname();
  // Locale prefix keeps the pill's layoutId from colliding across pages.
  const scope = pathname?.split("/")[1] ?? "en";
  const options: Array<{ value: MotionMode; label: string }> = [
    { value: "system", label: followSystem },
    { value: "reduced", label: reduceMotion },
  ];
  return (
    <div role="group" aria-label={label} className={`inline-flex items-center rounded-[var(--r-sm)] border border-ps-line p-0.5 ${className}`}>
      {options.map((option) => {
        const active = mode === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => setMotionMode(option.value)}
            className={`relative flex min-h-8 items-center rounded-[5px] px-3 text-[12.5px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ps-accent ${
              active ? "text-ps-ink" : "text-ps-muted hover:text-ps-ink"
            }`}
          >
            {active && (
              <motion.span
                layoutId={`motion-pill-${scope}`}
                aria-hidden="true"
                transition={SPRING}
                className="absolute inset-0 rounded-[5px] border border-ps-line-strong bg-ps-raised"
              />
            )}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
