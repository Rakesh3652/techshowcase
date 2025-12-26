/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primaryStart: '#2563eb',
        primaryEnd: '#1d4ed8',
        bgLight: '#f3f4f6'
      },
      boxShadow: {
        card: '0 6px 18px rgba(15,23,42,0.08)'
      },
      borderRadius: {
        xl2: '1rem'
      }
    }
  },
  plugins: []
}
