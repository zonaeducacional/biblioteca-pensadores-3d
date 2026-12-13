import tailwindcssAnimate from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        linen: '#F5EFE6',
        nocturne: '#120E0B',
        oak: {
          light: '#B68152',
          DEFAULT: '#8C5A32',
        },
        walnut: '#4A2E1B',
        amberWarm: {
          day: '#B87D3B',
          night: '#E8A85A',
        },
        charcoalWarm: '#241C15',
        ivorySoft: '#F3EAE0',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
