import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        e4s: {
          navy: "#0A2540",
          navyHover: "#13385E",
          blue: "#0066CC",
          blueHover: "#0052A3",
          forest: "#15803D",
          forestHover: "#166534",
          lime: "#84CC16",
          limeAccessible: "#4D7C0F",
          surface: "#FFFFFF",
          canvas: "#F8FAFC",
          muted: "#F1F5F9",
        },
        ink: {
          void: "var(--background)",
          surface: "var(--card)",
          raised: "var(--muted)",
          border: "var(--border)",
          light: "var(--muted-foreground)",
        },
        brand: {
          navy: "#0A2540",
          blue: "#0066CC",
          royalBlue: "#0066CC",
          forest: "#15803D",
          forestGreen: "#15803D",
          lime: "var(--primary)",
          limeBright: "#84CC16",
          limeHover: "var(--accent)",
          limeDark: "#3F6212",
          emerald: "var(--secondary)",
          emeraldHover: "#0052A3",
          emeraldDark: "#166534",
        },
        status: {
          pending: "#B45309",
          approved: "#15803D",
          rejected: "#BE123C",
          correction: "#0066CC",
          review: "#0F766E",
          revision: "#B45309",
          camera: "#0369A1",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
      },
      fontFamily: {
        sans: ["var(--font-body)", "Plus Jakarta Sans", "sans-serif"],
        display: ["var(--font-display)", "Plus Jakarta Sans", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
        arabic: ["var(--font-arabic-body)", "'Almarai'", "'Readex Pro'", "sans-serif"],
        arabicDisplay: ["var(--font-arabic-display)", "'Almarai'", "'Readex Pro'", "sans-serif"],
      },
      letterSpacing: {
        tagline: "0.25em",
      },
      backgroundImage: {
        "brand-gradient": "var(--brand-gradient)",
        "brand-gradient-hover": "var(--brand-gradient-hover)",
        "e4s-gradient": "linear-gradient(135deg, #15803D 0%, #0066CC 100%)",
        "e4s-hero-gradient": "linear-gradient(135deg, #0A2540 0%, #0066CC 60%, #15803D 100%)",
      },
      boxShadow: {
        "glow-sm": "0 2px 12px rgba(21, 128, 61, 0.14)",
        "glow-md": "0 4px 24px rgba(0, 102, 204, 0.18)",
      },
    },
  },
  plugins: [],
};

export default config;
