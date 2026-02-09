/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html','./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['ui-sans-serif','system-ui','Segoe UI','Roboto','Arial'] },
      boxShadow: {
        glow: '0 0 40px rgba(99,102,241,0.25)',
      },
      backgroundImage: {
        'grid': "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.08) 1px, transparent 0)",
      }
    },
  },
  plugins: [],
}
