/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        space: {
          950: "#050813",
          900: "#070b18",
          800: "#0c1226",
          700: "#141b35",
          600: "#1f2849",
        },
        gold: "#e8b974",
        azure: "#6ea8fe",
        ink: {
          50: "#f4f1ea",
          100: "#e6e0d4",
          200: "#c9c0ad",
          300: "#9a9078",
          400: "#6b6453",
        },
        subject: {
          science: "#5eead4",
          math: "#a78bfa",
          english: "#fbbf24",
          history: "#fb923c",
          psd: "#f472b6",
          life: "#84cc16",
          computing: "#60a5fa",
          learning: "#c084fc",
        },
      },
      fontFamily: {
        display: ['"Fraunces"', '"Songti SC"', 'serif'],
        serif: ['"Spectral"', '"Songti SC"', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        glow: "0 0 24px rgba(232,185,116,0.35)",
        node: "0 0 12px rgba(110,168,254,0.55)",
      },
      keyframes: {
        twinkle: {
          "0%, 100%": { opacity: "0.2" },
          "50%": { opacity: "1" },
        },
        floatUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        drift: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        flow: {
          "0%": { strokeDashoffset: "40" },
          "100%": { strokeDashoffset: "0" },
        },
      },
      animation: {
        twinkle: "twinkle 4s ease-in-out infinite",
        floatUp: "floatUp 0.8s cubic-bezier(0.2,0.8,0.2,1) both",
        drift: "drift 8s ease-in-out infinite",
        flow: "flow 2s linear infinite",
      },
    },
  },
  plugins: [],
};
