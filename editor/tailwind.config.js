/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#0f1115',
          node: '#1e2128',
          accent: '#3b82f6'
        }
      }
    },
  },
  plugins: [],
}