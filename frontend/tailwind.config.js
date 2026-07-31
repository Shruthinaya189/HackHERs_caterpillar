/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cat: {
          yellow: {
            DEFAULT: '#FFCD00', // Classic CAT Yellow
            hover: '#E5A900',
            light: '#FFE47E',
          },
          black: {
            DEFAULT: '#0F0F11',
            light: '#18181B',
            border: '#27272A',
          },
          gray: {
            DEFAULT: '#71717A',
            light: '#A1A1AA',
            dark: '#3F3F46',
          }
        }
      },
      fontSize: {
        '4xs': ['0.55rem', { lineHeight: '0.8rem' }],
        '3xs': ['0.65rem', { lineHeight: '0.95rem' }],
        '2xs': ['0.7rem',  { lineHeight: '1rem' }],
      },
    },
  },
  plugins: [],
}
