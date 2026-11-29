/**
 * Motion tokens — the numeric half of the one motion policy. CSS mirrors
 * these in globals.css (`--t-*`, `--ease-out`, `--spring`); Motion for React
 * consumes the objects below, so interface springs and CSS effects run on
 * the same clock. Reduced mode collapses CSS via `html[data-motion]` and
 * Motion via `MotionConfig reducedMotion="always"` (MotionProvider).
 */

/** Durations (ms) — one clock, three steps. */
export const DURATION = {
  fast: 140,
  base: 260,
  slow: 440,
} as const;

/** The house ease: fast start, long quiet settle. */
export const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Damped spring — the only spring the interface uses. Under-damped enough
 * to feel alive (a small overshoot), damped enough to land without wobble.
 */
export const SPRING = {
  type: "spring",
  stiffness: 320,
  damping: 26,
  mass: 0.9,
} as const;

/** A softer spring for large surfaces (cards, panels). */
export const SPRING_SOFT = {
  type: "spring",
  stiffness: 210,
  damping: 28,
  mass: 1,
} as const;
