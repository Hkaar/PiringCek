import type { Config } from "tailwindcss";

const v = (n: string) => `rgb(var(--${n}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: v("bg"),
        panel: v("panel"),
        sunken: v("sunken"),
        line: v("line"),
        "line-strong": v("line-strong"),
        forest: v("forest"),
        ink: { DEFAULT: v("ink"), 2: v("ink-2"), 3: v("ink-3") },
        brand: { DEFAULT: v("brand"), ink: v("brand-ink"), soft: v("brand-soft") },
        accent: { DEFAULT: v("accent"), ink: v("accent-ink") },
        info: { DEFAULT: v("info"), soft: v("info-soft") },
        low: { DEFAULT: v("low"), soft: v("low-soft") },
        mid: { DEFAULT: v("mid"), soft: v("mid-soft") },
        high: { DEFAULT: v("high"), soft: v("high-soft") },
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans Variable'", "system-ui", "sans-serif"],
      },
      borderRadius: { sm: "6px", md: "12px", lg: "16px", xl: "22px" },
      boxShadow: {
        lift: "0 1px 2px rgb(24 34 28 / 0.06), 0 8px 24px -12px rgb(24 34 28 / 0.18)",
        float: "0 2px 4px rgb(24 34 28 / 0.08), 0 18px 40px -16px rgb(24 34 28 / 0.35)",
        card: "var(--shadow-card)",
      },
      transitionTimingFunction: { out: "cubic-bezier(0.16, 1, 0.3, 1)" },
    },
  },
  plugins: [],
};
export default config;
