import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#12121A",
        panel: "#1A1A26",
        edge: "#2A2A3A",
        neon: {
          red: "#E8342A",
          gold: "#C9A227",
          teal: "#4FB6A6",
        },
        cream: "#EDEBE3",
        muted: "#8B8A96",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
        jp: ["var(--font-jp)", "sans-serif"],
      },
      boxShadow: {
        "neon-red": "0 0 6px rgba(232,52,42,.55), 0 0 20px rgba(232,52,42,.25)",
        "neon-gold": "0 0 6px rgba(201,162,39,.5), 0 0 20px rgba(201,162,39,.2)",
        "neon-teal": "0 0 6px rgba(79,182,166,.5), 0 0 20px rgba(79,182,166,.2)",
      },
    },
  },
  plugins: [],
};

export default config;
