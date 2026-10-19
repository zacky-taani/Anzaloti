import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "var(--color-primary)",
          hover: "#2F47B8",
          light: "rgba(59, 89, 228, 0.08)",
        },
        accent: {
          orange: "var(--color-accent-orange)",
          green: "var(--color-accent-green)",
        },
        danger: {
          DEFAULT: "var(--color-danger)",
        },
        surface: {
          light: {
            bg: "#F4F5F7",
            card: "#FFFFFF",
            border: "#E6E8EC",
            text: "#02061D",
            muted: "#6F767E",
          },
          dark: {
            bg: "#111315",
            header: "#16181A",
            card: "#1A1D1F",
            border: "#272B30",
            hover: "#202427",
            text: "#FFFFFF",
            muted: "#9A9FA5",
          },
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        display: ["var(--font-plus-jakarta)", "sans-serif"],
        mono: ["var(--font-sometype-mono)", "monospace"],
      },
      borderRadius: {
        anzaloti: "14px",
      },
    },
  },
  plugins: [],
};

export default config;
