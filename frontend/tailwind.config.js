/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "#030014", // Deep space dark background
        card: "#090520",       // Lighter card background
        primary: "#8b5cf6",    // Cyber Violet accent
        secondary: "#ec4899",  // Neon Pink secondary
        accent: "#10b981",     // Neon Emerald for success/high scores
        border: "#1e1b4b",     // Indigo-950 border color
        textMuted: "#94a3b8",  // Muted gray-blue text
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      },
      animation: {
        fadeIn: 'fadeIn 0.25s ease-out forwards',
      }
    },
  },
  plugins: [],
}
