import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#0B1628',
        secondary: '#111827',
        background: '#F8F7F3',
        gold: '#C9A45C',
        goldDark: '#7A5A20',
        ink: '#172033',
        muted: '#6B7280',
        line: '#E4E1D8',
      },
      fontFamily: {
        arabic: ['var(--font-arabic)', 'sans-serif'],
        serifAr: ['var(--font-arabic-kufi)', 'sans-serif'],
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        lg: '10px',
      },
      maxWidth: {
        content: '1180px',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.6s ease-out both',
      },
    },
  },
  plugins: [],
}
export default config
