import type { Config } from "tailwindcss";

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
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "Noto Sans",
          "PingFang TC",
          "Microsoft JhengHei",
          "sans-serif",
        ],
      },
      maxWidth: {
        content: "72rem",
      },
      boxShadow: {
        card: "0 1px 2px rgba(23, 25, 39, 0.05), 0 8px 24px rgba(11, 17, 48, 0.07)",
      },
    },
  },
  plugins: [],
};

export default config;
