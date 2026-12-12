import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,css}"],
  theme: {
    extend: {
      colors: {
        xred: { DEFAULT: "#b3121f", dark: "#7d0a14", light: "#d12a36" },
        xgreen: { DEFAULT: "#0f5132", dark: "#0a3822" },
        gold: { DEFAULT: "#f2b84b", dark: "#b98616" },
        cream: "#fff8ee",
        ink: "#2a1a14",
        muted: "#6d5a50",
        line: "#eadfd0",
      },
      fontFamily: {
        serif: ["Fraunces", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
} satisfies Config;
