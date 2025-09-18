/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./app/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        blush: "#ffdfe7",
        lilac: "#e8d9ff",
        mint: "#d8ffe8",
        sky: "#def3ff"
      }
    },
  },
  plugins: [],
}
