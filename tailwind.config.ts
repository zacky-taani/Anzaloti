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
          hover: "var(--color-primary-hover)",
          light: "var(--color-pale-blue)",
          soft: "var(--color-soft-blue)",
        },
        anzaloti: {
          blue: "#03045E",
          nearBlack: "#171717",
          paleBlue: "#EFF4FF",
          darkGray: "#3D3D3D",
          softBlue: "#E1EAFF",
          mutedGray: "#6B7280",
          hairlineGray: "#CCCBD0",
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
            border: "#CCCBD0",
            text: "#171717",
            muted: "#6B7280",
          },
          dark: {
            bg: "#000000",
            header: "#000000",
            card: "#000000",
            border: "#3D3D3D",
            hover: "#000000",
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
