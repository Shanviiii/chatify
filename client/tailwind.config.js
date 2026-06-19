/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#6C63FF', dark: '#5A52D5', light: '#8B85FF' },
        dark:    { DEFAULT: '#1E1F2E', card: '#2A2B3D', input: '#353648', border: '#3D3E54' },
      },
    },
  },
  plugins: [],
};

