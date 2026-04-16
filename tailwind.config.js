/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        muice: {
          green: '#0f7b49',
          yellow: '#e8b319',
          red: '#cf2a2a',
          blue: '#102d62'
        }
      }
    }
  },
  plugins: []
};
