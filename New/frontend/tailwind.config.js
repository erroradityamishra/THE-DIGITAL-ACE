/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F7F7F2',
        surface: '#FFFFFF',
        text: '#101114',
        muted: '#565A63',
        border: '#DEDED5',
        focal: '#101114',
        mint: '#7CFFB2',
        danger: '#B42318',
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '20px',
        control: '999px',
      },
    },
  },
  plugins: [],
};
