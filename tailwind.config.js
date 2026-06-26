/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Source Serif 4"', '"Spectral"', "Georgia", "Cambria", "serif"],
        display: ['"Spectral"', '"Source Serif 4"', "Georgia", "serif"],
      },
      colors: {
        paper: "#fbfaf7",
        ink: {
          DEFAULT: "#2b2722",
          soft: "#5c554c",
          faint: "#8a8175",
        },
        accent: {
          DEFAULT: "#8a5a2b",
          soft: "#b07d4a",
        },
        line: "#e8e3da",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(43, 39, 34, 0.04), 0 8px 24px rgba(43, 39, 34, 0.06)",
        lift: "0 2px 4px rgba(43, 39, 34, 0.06), 0 16px 40px rgba(43, 39, 34, 0.10)",
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
      },
    },
  },
  plugins: [],
};
