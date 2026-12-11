/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        zepto: {
          purple: '#3B006A',
          'purple-dark': '#280049',
          'purple-light': '#5A189A',
          pink: '#FF3269',
          'pink-hover': '#E62257',
          lavender: '#F6F0FF',
          mint: '#0C831F',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(59, 0, 106, 0.06)',
        'card-hover': '0 10px 28px rgba(59, 0, 106, 0.12)',
      },
    },
  },
  plugins: [],
};
