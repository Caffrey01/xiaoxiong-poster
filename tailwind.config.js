/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        'xb-blue': '#566CD9',
        'xb-blue-deep': '#27376F',
        'xb-blue-dark': '#2149BD',
        'xb-yellow': '#FBC71A',
        'xb-yellow-light': '#FFE08A',
        'xb-cream': '#FFF4DE',
        'xb-accent': '#3252C6',
      }
    }
  },
  plugins: []
}
