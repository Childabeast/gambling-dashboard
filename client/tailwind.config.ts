import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        sans: ["Manrope", "Avenir Next", "Segoe UI", "sans-serif"]
      },
      colors: {
        felt: {
          900: "#082019",
          800: "#0f3527",
          700: "#15513a"
        },
        casino: {
          bg: "#05070d",
          navy: "#07111f",
          panel: "#0c1726",
          gold: "#f2c14e",
          green: "#35d07f",
          red: "#ff5f6d"
        }
      },
      boxShadow: {
        glow: "0 0 36px rgba(242, 193, 78, 0.18)",
        greenGlow: "0 0 34px rgba(53, 208, 127, 0.18)",
        redGlow: "0 0 34px rgba(255, 95, 109, 0.16)"
      }
    }
  },
  plugins: []
} satisfies Config;
