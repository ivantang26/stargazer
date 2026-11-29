import type { Config } from "tailwindcss";

// Legacy semantic names (navy, accent, paper, ink, line) carry the shared
// palette; the Observing Log world tunes them in one place here. Public-site
// tokens use `ps` and resolve to CSS variables in globals.css.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#0b0f24",
          900: "#10142e",
          800: "#1a2044",
          700: "#2a3160",
        },
        accent: {
          soft: "#e9e5f8",
          400: "#7a6ce0",
          500: "#4635b8",
          600: "#38299b",
        },
        paper: "#f7f4ec",
        ink: {
          900: "#1d2135",
          700: "#454a63",
          500: "#5e6379",
          300: "#9ba0b5",
        },
        line: "#ded9c6",
        // Public-site semantic tokens; values live in globals.css.
        // (The `.public-site` scope re-tunes every var to graphite-dark;
        // the workspace keeps the paper values from `:root`.)
        ps: {
          bg: "var(--bg)",
          surface: "var(--surface)",
          raised: "var(--surface-3)",
          sunk: "var(--surface-2)",
          ink: "var(--ink)",
          "ink-soft": "var(--ink-soft)",
          muted: "var(--muted)",
          line: "var(--line)",
          "line-strong": "var(--line-strong)",
          accent: "var(--accent)",
          "accent-ink": "var(--accent-ink)",
          "accent-soft": "var(--accent-soft)",
          "accent-text": "var(--accent-text)",
          ice: "var(--ice)",
          "ice-soft": "var(--ice-soft)",
          warn: "var(--warn)",
          "warn-soft": "var(--warn-soft)",
          danger: "var(--danger)",
          "danger-soft": "var(--danger-soft)",
          ok: "var(--ok)",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-geist-sans)",
          "PingFang TC",
          "Microsoft JhengHei",
          "Noto Sans TC",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      maxWidth: {
        content: "72rem",
      },
      boxShadow: {
        card: "0 2px 4px rgba(16, 20, 46, 0.06), 0 16px 40px -16px rgba(16, 20, 46, 0.24)",
        // Featured-ring glow on the graphite field (pricing, satellites).
        glow: "0 0 0 1px rgba(165, 149, 248, 0.35), 0 8px 40px -8px rgba(165, 149, 248, 0.25)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
