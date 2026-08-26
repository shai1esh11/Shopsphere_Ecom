/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#1B1F3B',
          light: '#2C3260',
          soft: '#3D4370',
        },
        paper: '#FAF8F4',
        ember: {
          DEFAULT: '#E8590C',
          dark: '#C4470A',
          light: '#FDE9DB',
        },
        teal: {
          DEFAULT: '#0F766E',
          light: '#E5F5F3',
        },
        gold: '#D4A017',
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(27,31,59,0.06), 0 4px 12px rgba(27,31,59,0.06)',
        'card-hover': '0 2px 4px rgba(27,31,59,0.08), 0 12px 24px rgba(27,31,59,0.10)',
      },
    },
  },
  plugins: [],
};
