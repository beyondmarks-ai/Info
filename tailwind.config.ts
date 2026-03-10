import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Black theme (avoid pure #000 for eye comfort)
        surface: {
          DEFAULT: "#121212",
          elevated: "#1E1E1E",
          card: "#1E1E1E",
        },
        // Text hierarchy
        "text-primary": "#F1F5F9",
        "text-secondary": "#94A3B8",
        // Accent: teal (premium on black)
        accent: {
          DEFAULT: "#14B8A6",
          hover: "#0D9488",
          muted: "rgba(20, 184, 166, 0.2)",
        },
      },
      fontFamily: {
        heading: ["var(--font-heading)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
