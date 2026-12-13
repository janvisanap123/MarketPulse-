/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FAF7F0',
        cream: '#F1EBDD',
        gold: {
          DEFAULT: '#C6A15B',
          light: '#E8D8AE',
          dark: '#A48240',
        },
        brown: {
          DEFAULT: '#4A3024',
          espresso: '#2D211B',
        },
        muted: '#897C6A',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        data: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px rgba(45, 33, 27, 0.05)',
        soft: '0 2px 10px rgba(45, 33, 27, 0.04)',
      },
    },
  },
  plugins: [],
};
