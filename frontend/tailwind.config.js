/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/components/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: "#2563eb",
        accent: "#10b981",
        muted: "#6b7280",
        background: "#f9fafb"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui"]
      },
      boxShadow: {
        card: "0 2px 8px rgba(0,0,0,0.05)",
        nav: "0 2px 6px rgba(0,0,0,0.06)"
      }
    },
  },
  plugins: [],
};
