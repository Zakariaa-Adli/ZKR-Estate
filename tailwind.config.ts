import type { Config } from "tailwindcss";

/**
 * ZKR Estate — Atlantique Editorial design tokens.
 * Colour values mirror discovery/m1-design/DESIGN-SYSTEM.md.
 * Theme-aware surfaces use CSS custom properties defined in src/app/globals.css.
 */
const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      screens: {
        xs: "360px",
        sm: "480px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1440px"
      },
      colors: {
        page: "var(--color-page)",
        surface: "var(--color-surface)",
        subtle: "var(--color-subtle)",
        elevated: "var(--color-elevated)",
        line: "var(--color-line)",
        control: "var(--color-control)",
        fg: "var(--color-fg)",
        muted: "var(--color-muted)",
        ink: {
          DEFAULT: "#14201F",
          atl: "#102A2E",
          deep: "#0D1F22"
        },
        chalk: "#F7F7F3",
        mist: "#EEF0EB",
        stone: {
          200: "#DFE3DC",
          300: "#C5CCC4",
          400: "#8A9794",
          500: "#56615E",
          600: "#3B4643"
        },
        terra: {
          DEFAULT: "#B54E24",
          hover: "#9E421E",
          active: "#863718",
          subtle: "#F6E7DF",
          deep: "#8A3819"
        },
        zellige: {
          DEFAULT: "#0E766E",
          dark: "#0A5A54",
          subtle: "#E2F1EF",
          light: "#7FD7CF"
        },
        success: {
          DEFAULT: "#1F6B4B",
          soft: "#E6F2EB",
          text: "#13503A"
        },
        warning: {
          DEFAULT: "#8A5600",
          soft: "#FBF0DD",
          text: "#6B4300"
        },
        danger: {
          DEFAULT: "#A32B2B",
          hover: "#842020",
          soft: "#FBEAEA",
          text: "#842020"
        },
        info: {
          DEFAULT: "#1C5D8A",
          soft: "#E8F2F8",
          text: "#164B70"
        },
        "on-ink": "#F5F4EF",
        "on-ink-muted": "#B8C4C1"
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "var(--font-ar-sans)",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        display: [
          "var(--font-display)",
          "var(--font-ar-display)",
          "ui-serif",
          "Georgia",
          "serif"
        ]
      },
      borderRadius: {
        xs: "2px",
        sm: "4px",
        md: "6px",
        lg: "8px"
      },
      boxShadow: {
        xs: "0 1px 2px rgba(11,20,24,0.06)",
        sm: "0 4px 12px rgba(11,20,24,0.08)",
        md: "0 12px 32px rgba(11,20,24,0.12)"
      },
      maxWidth: {
        content: "1240px",
        prose: "68ch"
      },
      transitionDuration: {
        fast: "120ms",
        base: "180ms",
        media: "240ms"
      },
      transitionTimingFunction: {
        standard: "cubic-bezier(0.23, 1, 0.32, 1)",
        drawer: "cubic-bezier(0.32, 0.72, 0, 1)"
      }
    }
  },
  plugins: []
};

export default config;
