/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        bg: { DEFAULT: "#FAFAF8", dark: "#0E0E10" },
        surface: { DEFAULT: "#FFFFFF", dark: "#1A1A1D" },
        raised: { DEFAULT: "#F0EFEC", dark: "#242428" },
        line: { DEFAULT: "#E4E2DE", dark: "#2E2E33" },
        ink: { DEFAULT: "#17171A", dark: "#F5F5F1" },
        muted: { DEFAULT: "#6B6B73", dark: "#A1A1AA" },
        accent: { DEFAULT: "#C81E3C", dark: "#E11D48" },
        "accent-press": { DEFAULT: "#A3162F", dark: "#BE123C" },
        gold: { DEFAULT: "#D99A00", dark: "#FBBF24" },
      },
    },
  },
  plugins: [],
};