import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#0F5132', light: '#1a7a4a', dark: '#0a3d24' },
        secondary: { DEFAULT: '#D4AF37', light: '#e0c056', dark: '#b8952d' },
      },
      fontFamily: { sans: ['Cairo', 'sans-serif'], arabic: ['Cairo', 'sans-serif'] },
    },
  },
  plugins: [],
}
export default config