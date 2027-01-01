/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  safelist: ["col-span-4", "col-span-8", "col-span-12", "md:col-span-2", "md:col-span-3", "md:col-span-4", "md:col-span-5", "md:col-span-8", "md:col-span-12", "lg:col-span-4", "lg:col-span-7", "lg:col-span-8", "lg:col-span-12"],
  theme: {
    extend: {
      colors: {
        paper: "var(--surface-paper)",
        sheet: "var(--surface-sheet)",
        margin: "var(--surface-margin)",
        inset: "var(--surface-inset)",
        ink: {
          DEFAULT: "var(--ink-primary)",
          secondary: "var(--ink-secondary)",
          muted: "var(--ink-muted)",
        },
        rule: {
          DEFAULT: "var(--rule-subtle)",
          strong: "var(--rule-strong)",
          ink: "var(--rule-ink)",
        },
        cobalt: {
          DEFAULT: "var(--action-primary)",
          hover: "var(--action-primary-hover)",
          soft: "var(--action-primary-soft)",
          rule: "var(--action-primary-rule)",
        },
        proven: {
          DEFAULT: "var(--status-proven)",
          soft: "var(--status-proven-soft)",
          rule: "var(--status-proven-rule)",
        },
        estimated: {
          DEFAULT: "var(--status-estimated)",
          soft: "var(--status-estimated-soft)",
          rule: "var(--status-estimated-rule)",
        },
        gap: {
          DEFAULT: "var(--status-gap-text)",
          accent: "var(--status-gap)",
          hover: "var(--status-gap-hover)",
          soft: "var(--status-gap-soft)",
          rule: "var(--status-gap-rule)",
          text: "var(--status-gap-text)",
        },
        error: { text: "var(--error-text)" },
        working: {
          DEFAULT: "var(--status-ai)",
          soft: "var(--status-ai-soft)",
          rule: "var(--status-ai-rule)",
        },
      },
      fontFamily: {
        serif: ["Newsreader", "Georgia", "Cambria", "serif"],
        sans: ["Instrument Sans", "system-ui", "-apple-system", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        xs: "2px",
        sm: "4px",
        md: "6px",
        lg: "10px",
      },
      boxShadow: {
        sheet: "0 1px 2px rgba(26, 26, 23, 0.04), 0 8px 24px -14px rgba(26, 26, 23, 0.12)",
        popover: "0 4px 12px rgba(26, 26, 23, 0.06), 0 18px 40px -16px rgba(26, 26, 23, 0.18)",
      },
      transitionTimingFunction: {
        atlas: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        reveal: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        atlasPulse: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.72", transform: "scale(1.04)" },
        },
        atlasShimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        atlasSlideIn: {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "atlas-pulse": "atlasPulse 1.8s ease-in-out infinite",
        "atlas-shimmer": "atlasShimmer 1.6s ease-in-out infinite",
        "atlas-in": "atlasSlideIn 220ms cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};
