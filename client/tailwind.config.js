/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#0B1220', 2: '#141E36', 3: '#1B2640' },
        lime: { DEFAULT: '#C6F432', hover: '#B5E21F' },
        orange: { DEFAULT: '#FF6B1A', soft: '#FF8A47' },
        surface: '#F3F5F9',
        card: '#FFFFFF',
        line: '#E1E5EE',
        ink: '#0B1220',
        muted: '#55607A',
        'muted-dark': { DEFAULT: '#A9B4CC', light: '#C3CCE0' },
        input: '#8A94AD',
        focus: '#C6F432',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
        display: ['Barlow Condensed', 'Impact', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
