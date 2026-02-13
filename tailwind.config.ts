import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        terrain: {
          50: '#f5f3ef',
          100: '#e8e4db',
          200: '#d4cbb9',
          300: '#baaa8f',
          400: '#a08d6f',
          500: '#8b7658',
          600: '#73604a',
          700: '#5d4d3e',
          800: '#4e4137',
          900: '#433931',
        },
        forest: {
          50: '#f1f7f4',
          100: '#ddeee4',
          200: '#bdddc9',
          300: '#92c5a6',
          400: '#65a77f',
          500: '#458763',
          600: '#336d4f',
          700: '#2a5740',
          800: '#244635',
          900: '#1f3a2d',
        },
        canyon: {
          50: '#fef6ee',
          100: '#fcebd6',
          200: '#f8d3ad',
          300: '#f4b479',
          400: '#ef8b43',
          500: '#eb6b1f',
          600: '#dc5215',
          700: '#b73c14',
          800: '#923118',
          900: '#762a16',
        },
        sky: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#b9e5fe',
          300: '#7cd0fd',
          400: '#37b9fa',
          500: '#0da0eb',
          600: '#017ec8',
          700: '#0264a2',
          800: '#065486',
          900: '#0b466f',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'topo-pattern': "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
};

export default config;
