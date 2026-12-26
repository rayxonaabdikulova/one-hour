import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#F4F1EA",
        obsidian: "#111110",
        surface: "#EBE6DC",
        vermilion: "#FF4D2D",
        muted: "#5C5A55",
      },
      borderRadius: {
        editorial: "6px",
      },
      fontFamily: {
        display: ["var(--font-instrument)", "var(--font-cormorant)", "Times New Roman", "serif"],
        serif: ["var(--font-instrument)", "var(--font-cormorant)", "Times New Roman", "serif"],
        sans: ["var(--font-jakarta)", "Segoe UI", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
    },
  },
};

export default config;
