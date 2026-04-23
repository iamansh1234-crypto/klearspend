import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mortend: [
          "Mortend",
          "Poppins",
          "Sora",
          "Space Grotesk",
          "sans-serif",
        ],
        cascadia: [
          "Cascadia Code",
          "SF Mono",
          "Monaco",
          "Courier New",
          "monospace",
        ],
        poppins: ["Poppins", "sans-serif"],
        sora: ["Sora", "sans-serif"],
      },
      fontWeight: {
        300: "300",
        400: "400",
        500: "500",
        600: "600",
        700: "700",
        800: "800",
      },
      colors: {
        klear: {
          purple: "#8238eb", // Primary
          yellow: "#ffd60a", // Secondary
          "off-white": "#fff3d1", // Background Light
          dark: "#300d35", // Midnight Violet
          "purple-600": "#672ebf", // Supporting
          "purple-700": "#6b207a", // Supporting
          "purple-800": "#51175b", // Supporting
        },
      },
      screens: {
        xs: "320px",
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
      },
      spacing: {
        "safe-top": "env(safe-area-inset-top)",
        "safe-bottom": "env(safe-area-inset-bottom)",
      },
      fontSize: {
        xxs: "0.625rem",
        xs: "0.8rem",
        sm: "0.875rem",
        base: "0.95rem",
        lg: "1.05rem",
        xl: "1.2rem",
        "2xl": "1.5rem",
        "3xl": "1.875rem",
      },
      boxShadow: {
        glow: "0 0 30px rgba(130, 56, 235, 0.2)",
        "glow-yellow": "0 0 30px rgba(255, 214, 10, 0.2)",
        "glow-lg": "0 0 50px rgba(130, 56, 235, 0.3)",
        sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
        md: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
        lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
      },
      borderRadius: {
        lightning: "18px",
      },
      letterSpacing: {
        tighter: "-0.02em",
        tight: "-0.01em",
        normal: "0em",
        wide: "0.2px",
        wider: "0.3px",
        widest: "0.5px",
      },
      lineHeight: {
        tight: "1.1",
        snug: "1.2",
        normal: "1.5",
        relaxed: "1.6",
        loose: "1.75",
      },
    },
  },
  plugins: [],
} satisfies Config;