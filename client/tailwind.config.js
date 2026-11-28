/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ['var(--font-family-code)'],
      },
      colors: {
        primary: {
          50: 'var(--color-background-muted)',
          100: 'var(--color-accent-muted)',
          200: 'color-mix(in srgb, var(--color-accent) 20%, var(--color-background-body))',
          300: 'color-mix(in srgb, var(--color-accent) 40%, var(--color-background-body))',
          400: 'color-mix(in srgb, var(--color-accent) 70%, var(--color-background-body))',
          500: 'var(--color-accent)',
          600: 'var(--color-accent)',
          700: 'color-mix(in srgb, var(--color-accent) 88%, black)',
          800: 'color-mix(in srgb, var(--color-accent) 76%, black)',
          900: 'color-mix(in srgb, var(--color-accent) 64%, black)',
        },
        gold: {
          50: 'var(--color-warning-muted)',
          100: 'var(--color-warning-muted)',
          200: 'color-mix(in srgb, var(--color-warning) 30%, var(--color-background-body))',
          300: 'color-mix(in srgb, var(--color-warning) 55%, var(--color-background-body))',
          400: 'var(--color-warning)',
          500: 'var(--color-warning)',
          600: 'var(--color-text-warning)',
          700: 'color-mix(in srgb, var(--color-text-warning) 88%, black)',
          800: 'color-mix(in srgb, var(--color-text-warning) 76%, black)',
          900: 'color-mix(in srgb, var(--color-text-warning) 64%, black)',
        },
        gray: {
          50: 'var(--color-background-body)',
          100: 'var(--color-background-muted)',
          200: 'var(--color-border)',
          300: 'var(--color-border-emphasized)',
          400: 'var(--color-text-disabled)',
          500: 'var(--color-text-secondary)',
          600: 'var(--color-text-secondary)',
          700: 'var(--color-text-primary)',
          800: 'var(--color-text-primary)',
          900: 'var(--color-text-primary)',
        },
      },
    },
  },
  plugins: [],
};






