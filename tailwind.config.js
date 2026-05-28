/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      colors: {
        ink: "#10130f",
        paper: "#f6f5ef",
        moss: {
          50: "#f1f5ee",
          100: "#dde7d3",
          200: "#bcceaa",
          300: "#93b079",
          400: "#6d9152",
          500: "#52743a",
          600: "#3f5c2d",
          700: "#324826",
          800: "#293a20",
          900: "#23311d",
        },
        clay: "#c4622d",
      },
    },
  },
  plugins: [],
};
