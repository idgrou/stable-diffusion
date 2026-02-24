/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f4ff',
          100: '#dce8ff',
          200: '#b9d2ff',
          300: '#8ab4ff',
          400: '#5a8bff',
          500: '#3b6ef5',
          600: '#2a52e8',
          700: '#2240d4',
          800: '#2036ab',
          900: '#1e3287',
          950: '#162057',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
