import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#102026",
        brand: {
          50: "#eefdf8",
          100: "#d6f8ef",
          500: "#0f9f8d",
          600: "#0b7f73",
          700: "#0b665e"
        },
        coral: "#f9735b",
        gold: "#f5b544",
        violet: "#7567d8"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(16, 32, 38, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
