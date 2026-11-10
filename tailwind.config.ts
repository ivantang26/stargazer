import type { Config } from "tailwindcss";

// Public semantic tokens use `ps`; the legacy names (navy, paper, ink, line)
// carry the warm workspace palette.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#171816",
          900: "#232421",
          800: "#343630",
          700: "#484a43",
        },
        accent: {
          soft: "#eee4ce",
          400: "#d9b36a",
          500: "#c99b3f",
          600: "#765714",
        },
        paper: "#F4F3EF",
        ink: {
          900: "#232421",
          700: "#54564F",
          500: "#70736A",
          300: "#9A9C94",
        },
        line: "#DDDDD6",
        // Public-site semantic tokens; values (and dark mode) live in globals.css.
        ps: {
          bg: "var(--bg)",
          surface: "var(--surface)",
          sunk: "var(--surface-2)",
          ink: "var(--ink)",
          muted: "var(--muted)",
          line: "var(--line)",
          accent: "var(--accent)",
          "accent-ink": "var(--accent-ink)",
          "accent-soft": "var(--accent-soft)",
          warn: "var(--warn)",
          "warn-soft": "var(--warn-soft)",
          danger: "var(--danger)",
          "danger-soft": "var(--danger-soft)",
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
        card: "0 1px 2px rgba(24, 24, 27, 0.04), 0 4px 16px rgba(24, 24, 27, 0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
