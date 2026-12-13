import type { Config } from 'tailwindcss'

const config: Config = {
  // The site has one light theme; without this, dark: styles follow the OS setting.
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-inika)', 'serif'],
        body: ['var(--font-ibm)', 'serif'],
      }
    },
  },
  plugins: [],
}

export default config
