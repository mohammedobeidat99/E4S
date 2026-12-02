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
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        ink: {
          void: "var(--background)",
          surface: "var(--card)",
          raised: "var(--muted)",
          border: "var(--border)",
          light: "var(--muted-foreground)",
        },
        brand: {
          lime: "var(--primary)",
          limeHover: "var(--accent)",
          limeDark: "#365314",
          emerald: "var(--secondary)",
          emeraldHover: "#0f766e",
          emeraldDark: "#115e59",
          navy: "#0A2540",
          blue: "#0066CC",
          green: "#15803D",
        },
        status: {
          pending: "#D97706",
          approved: "#10B981",
          rejected: "#C0504D",
          correction: "#5B7FBF",
          review: "#0D9488",
          revision: "#F59E0B",
          camera: "#0284C7",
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
        "brand-gradient": "linear-gradient(135deg, #9BD13A 0%, #1FA37A 100%)",
        "brand-gradient-hover": "linear-gradient(135deg, #A8E043 0%, #23B88A 100%)",
        "hero-glow": "radial-gradient(ellipse at center, rgba(163, 230, 53, 0.15), transparent 70%)",
      },
      boxShadow: {
        "glow-sm": "0 0 15px rgba(155, 209, 58, 0.15)",
        "glow-md": "0 0 25px rgba(155, 209, 58, 0.22)",
      },
    },
  },
  plugins: [],
};

export default config;
