import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
  cream: "#f2eee8",      // warmer, less bright
  charcoal: "#2a2f36",   // softer than pure dark grey
  muted: "#6b7280",
  accent: "#d4a017",     // less neon gold
  accentSoft: "#ead9a0",
  surface: "#f7f2ea",
  surfaceAlt: "#e9e3d9",
  borderSoft: "#d6d0c7",
},
      fontFamily: {
        display: ["Georgia", "serif"],
        body: ["system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;