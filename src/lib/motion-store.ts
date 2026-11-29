/**
 * The one motion policy (PRD: "one shared motion policy across Motion, CSS,
 * Three.js and timers"). A tiny framework-agnostic store — no React — so the
 * WebGL scene and imperative timers can consult the same source of truth the
 * CSS reads from `html[data-motion]`.
 *
 *   mode "system"  — follow `prefers-reduced-motion` (default)
 *   mode "reduced" — visitor overrode: reduce everything, on any OS setting
 *
 * The store also tracks document visibility so a hidden tab can pause all
 * decorative animation (`html[data-visible="false"]` for CSS; `isVisible()`
 * for JS consumers). Both attributes are mirrored onto <html> by
 * `applyToDocument`, and again before first paint by the inline bootstrap
 * script rendered in the layouts, so a "Reduce" choice never flashes.
 */

export type MotionMode = "system" | "reduced";
export type MotionLevel = "full" | "reduced";

const STORAGE_KEY = "stargazer.motion";
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

type Listener = () => void;

let mode: MotionMode = "system";
const listeners = new Set<Listener>();

function readStoredMode(): MotionMode {
  if (typeof window === "undefined") return "system";
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "reduced" ? "reduced" : "system";
  } catch {
    return "system";
  }
}

/** The effective level after the visitor's choice meets the OS setting. */
export function motionLevel(): MotionLevel {
  if (mode === "reduced") return "reduced";
  if (typeof window !== "undefined" && window.matchMedia?.(REDUCE_QUERY).matches) return "reduced";
  return "full";
}

export function motionMode(): MotionMode {
  return mode;
}

export function documentVisible(): boolean {
  return typeof document === "undefined" ? true : !document.hidden;
}

function applyToDocument() {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.motion = motionLevel();
  root.dataset.visible = document.hidden ? "false" : "true";
}

export function setMotionMode(next: MotionMode) {
  if (next === mode) return;
  mode = next;
  try {
    if (next === "reduced") window.localStorage.setItem(STORAGE_KEY, "reduced");
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Private browsing: the choice lives for this session only.
  }
  applyToDocument();
  listeners.forEach((l) => l());
}

/** Subscribe to policy changes; returns the unsubscribe function. */
export function subscribeMotion(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Called once per root layout on mount; wires the OS media query. */
export function initMotionPolicy() {
  if (typeof window === "undefined") return () => {};
  mode = readStoredMode();
  applyToDocument();
  const query = window.matchMedia(REDUCE_QUERY);
  const onChange = () => {
    applyToDocument();
    listeners.forEach((l) => l());
  };
  const onVisibility = () => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.visible = document.hidden ? "false" : "true";
    }
  };
  query.addEventListener?.("change", onChange);
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    query.removeEventListener?.("change", onChange);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

/**
 * Damped-catch-up helper shared by JS animators (scramble timers, scene
 * camera): advance `current` toward `target` by an exponential smoothing
 * step over the frame's delta time. Returns the new value.
 */
export function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}
