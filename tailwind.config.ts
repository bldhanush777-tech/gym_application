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
        carbon: {
          950: "#090B0E", // Deep Carbon Canvas
          900: "#0F1318",
          850: "#12161C", // Elevated surface
          800: "#181D24", // Hover / Secondary card
          700: "#222933", // Borders & separators
          600: "#2F3846",
          500: "#4B5565",
          400: "#94A3B8",
          300: "#CBD5E1",
          200: "#E2E8F0",
          100: "#F1F5F9",
        },
        volt: {
          DEFAULT: "#E5FF00", // Athletic Volt brand accent
          hover: "#D4EC00",
          glow: "rgba(229, 255, 0, 0.15)",
          muted: "rgba(229, 255, 0, 0.08)",
        },
        crimson: {
          DEFAULT: "#EF4444", // Crimson highlight
          hover: "#DC2626",
          glow: "rgba(239, 68, 68, 0.15)",
        },
        status: {
          active: "#10B981", // Emerald
          expiring: "#F59E0B", // Amber
          expired: "#F43F5E", // Rose
          frozen: "#06B6D4", // Cyan
        },
      },
      fontFamily: {
        heading: ["Plus Jakarta Sans", "Space Grotesk", "sans-serif"],
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["JetBrains Mono", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      boxShadow: {
        "volt-glow": "0 0 25px -5px rgba(229, 255, 0, 0.3)",
        "crimson-glow": "0 0 25px -5px rgba(239, 68, 68, 0.3)",
        "amber-glow": "0 0 25px -5px rgba(245, 158, 11, 0.3)",
        "card-subtle": "0 8px 32px 0 rgba(0, 0, 0, 0.45)",
      },
      borderColor: {
        hairline: "rgba(255, 255, 255, 0.06)",
        "hairline-bright": "rgba(255, 255, 255, 0.12)",
      },
      keyframes: {
        pulseVolt: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.85", transform: "scale(1.02)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "pulse-volt": "pulseVolt 2.5s ease-in-out infinite",
        shimmer: "shimmer 2s infinite linear",
      },
    },
  },
  plugins: [],
};
export default config;
