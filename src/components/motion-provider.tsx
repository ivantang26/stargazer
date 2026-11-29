"use client";

import { useEffect, useSyncExternalStore } from "react";
import { MotionConfig } from "motion/react";
import { initMotionPolicy, motionLevel, subscribeMotion, type MotionLevel } from "@/lib/motion-store";

/**
 * The React face of the one motion policy. Mounts the store (media query +
 * visibility wiring) and teaches Motion for React about the visitor's
 * choice: `reducedMotion="always"` strips transforms and layout animation
 * while opacity feedback survives, matching the CSS gate on
 * `html[data-motion]`. The Three.js scene and imperative timers read the
 * same store directly — there is no second policy.
 */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  const level = useSyncExternalStore(
    subscribeMotion,
    motionLevel,
    // Server snapshot: content must render fully-formed before hydration.
    () => "full" as MotionLevel,
  );

  useEffect(() => initMotionPolicy(), []);

  return <MotionConfig reducedMotion={level === "reduced" ? "always" : "never"}>{children}</MotionConfig>;
}
