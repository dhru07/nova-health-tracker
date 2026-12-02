/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        nova: {
          navy: '#0B132B',
          slate: '#1C2541',
          teal: '#0D9488',
          emerald: '#10B981',
          mint: '#CCFBF1',
          canvas: '#F6F8FB',
        },
      },
      boxShadow: {
        card: '0 14px 34px -10px rgba(11, 19, 43, 0.28)',
        soft: '0 4px 20px -4px rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
};
