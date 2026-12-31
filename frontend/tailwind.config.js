/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F7F4EE",
        sheet: "#FFFDF9",
        margin: "#EFEAE0",
        inset: "#E7E1D5",
        ink: {
          DEFAULT: "#1A1A17",
          secondary: "#4A4942",
          muted: "#646158",
        },
        rule: {
          DEFAULT: "#DDD7CA",
          strong: "#C4BCAE",
          ink: "#1A1A17",
        },
        cobalt: {
          DEFAULT: "#2743D6",
          hover: "#1E35B0",
          soft: "#E9EEFC",
          rule: "#BAC6F5",
        },
        gap: {
          DEFAULT: "#B23A32",
          hover: "#962E27",
          soft: "#F7E9E7",
          rule: "#E2BDB9",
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
