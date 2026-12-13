/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f4f2ff', 100: '#ebe7ff', 200: '#d9d2ff', 300: '#bcb0ff', 400: '#9b88fd',
          500: '#7f68fb', 600: '#6d5efc', 700: '#5a47e0', 800: '#4a3bb3', 900: '#3b3090',
        },
        ink: { 900: '#14122b', 700: '#3a3856', 500: '#6b6a85', 400: '#8f8ea8', 200: '#e6e4f2', 100: '#f1f0f9' },
        sky2: { 400: '#5aa9ff', 500: '#3d8fff' },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(20,18,43,0.04), 0 8px 24px -8px rgba(109,94,252,0.12)',
        lift: '0 12px 40px -12px rgba(109,94,252,0.28)',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(10px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        pulseRing: { '0%': { transform: 'scale(1)', opacity: '0.5' }, '100%': { transform: 'scale(1.8)', opacity: '0' } },
      },
      animation: { fadeUp: 'fadeUp .5s ease both', pulseRing: 'pulseRing 1.6s ease-out infinite' },
    },
  },
  plugins: [],
};
