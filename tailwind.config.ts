import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        purple: {
          50:  '#f5f0ff',
          100: '#ede5ff',
          200: '#dcceff',
          300: '#c4a8ff',
          400: '#a878ff',
          500: '#8b45ff',
          600: '#7c22ff',
          700: '#6d12ef',
          800: '#5c0ec9',
          900: '#4A0E8F',  // Primary brand purple
          950: '#2e0660',
        },
        gold: {
          50:  '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#C9A84C',  // Primary brand gold
          600: '#b8963e',
          700: '#9a7a28',
          800: '#7e6320',
          900: '#6b5218',
        },
        cream: {
          50:  '#fdfcf8',
          100: '#faf7f0',
          200: '#f5ede0',
          300: '#ede0cc',
        },
        satin: {
          dark:  '#1a0530',  // Deep satin background
          mid:   '#2d0a52',
          light: '#3f1070',
        },
      },
      fontFamily: {
        display: ['var(--font-cormorant)', 'Georgia', 'serif'],
        body:    ['var(--font-inter)', 'system-ui', 'sans-serif'],
        accent:  ['var(--font-playfair)', 'Georgia', 'serif'],
      },
      backgroundImage: {
        'satin-gradient':    'linear-gradient(135deg, #4A0E8F 0%, #2d0a52 50%, #1a0530 100%)',
        'gold-gradient':     'linear-gradient(135deg, #C9A84C 0%, #fde68a 50%, #C9A84C 100%)',
        'luxury-hero':       'linear-gradient(180deg, #1a0530 0%, #2d0a52 40%, #4A0E8F 100%)',
        'card-shimmer':      'linear-gradient(105deg, transparent 40%, rgba(201,168,76,0.1) 50%, transparent 60%)',
        'purple-radial':     'radial-gradient(ellipse at top, #4A0E8F 0%, #1a0530 70%)',
      },
      animation: {
        'shimmer':     'shimmer 2.5s infinite',
        'float':       'float 6s ease-in-out infinite',
        'pulse-gold':  'pulse-gold 2s ease-in-out infinite',
        'slide-up':    'slide-up 0.5s ease-out',
        'fade-in':     'fade-in 0.6s ease-out',
      },
      keyframes: {
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
        'pulse-gold': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(201,168,76,0.4)' },
          '50%':      { boxShadow: '0 0 20px 8px rgba(201,168,76,0.2)' },
        },
        'slide-up': {
          '0%':   { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        'fade-in': {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      boxShadow: {
        'luxury': '0 25px 50px -12px rgba(74, 14, 143, 0.4)',
        'gold':   '0 4px 24px rgba(201, 168, 76, 0.3)',
        'card':   '0 8px 32px rgba(26, 5, 48, 0.6)',
        'glow':   '0 0 40px rgba(74, 14, 143, 0.5)',
      },
    },
  },
  plugins: [],
}

export default config
