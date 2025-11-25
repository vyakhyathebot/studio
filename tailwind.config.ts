
import type {Config} from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        body: ['Roboto', 'sans-serif'],
        headline: ['Roboto', 'sans-serif'],
        code: ['monospace'],
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar-background))',
          foreground: 'hsl(var(--sidebar-foreground))',
          primary: 'hsl(var(--sidebar-primary))',
          'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
          accent: 'hsl(var(--sidebar-accent))',
          'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
          border: 'hsl(var(--sidebar-border))',
          ring: 'hsl(var(--sidebar-ring))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0',
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: '0',
          },
        },
        'slide-in-bounce': {
          '0%': {
            transform: 'translateX(-200px)',
            opacity: '0',
          },
          '60%': {
            transform: 'translateX(40px)',
            opacity: '1',
          },
          '80%': {
            transform: 'translateX(-20px)',
          },
          '100%': {
            transform: 'translateX(0)',
          },
        },
        'flip-horizontal-once': {
          '0%': {
            transform: 'rotateY(0)',
          },
          '100%': {
            transform: 'rotateY(360deg)',
          },
        },
        'slide-in-right': {
          '0%': {
            transform: 'translateX(100vw)',
            opacity: '0',
          },
          '100%': {
            transform: 'translateX(0)',
            opacity: '1',
          },
        },
        'slide': {
          '0%': {
            transform: 'translateX(0)',
          },
          '100%': {
            transform: 'translateX(-100%)',
          },
        },
        'typing-text': {
          '0%': { 'width': '0', 'content': '\'\'', },
          '11.11%': { 'width': '6ch', 'content': '\'laptop\'' },
          '22.22%': { 'width': '6ch', 'content': '\'laptop\'' },
          '33.33%': { 'width': '0', 'content': '\'laptop\'' },
          '33.34%': { 'width': '0', 'content': '\'\'', },
          '44.44%': { 'width': '6ch', 'content': '\'pickel\'' },
          '55.55%': { 'width': '6ch', 'content': '\'pickel\'' },
          '66.66%': { 'width': '0', 'content': '\'pickel\'' },
          '66.67%': { 'width': '0', 'content': '\'\'', },
          '77.77%': { 'width': '8ch', 'content': '\'Tweezers\'' },
          '88.88%': { 'width': '8ch', 'content': '\'Tweezers\'' },
          '100%': { 'width': '0', 'content': '\'Tweezers\'' },
        },
        caret: {
          '0%': { 'border-color': 'transparent' },
          '50%': { 'border-color': 'currentColor' },
          '100%': { 'border-color': 'transparent' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'slide-in-bounce': 'slide-in-bounce 1s ease-out forwards',
        'flip-horizontal-once':
          'flip-horizontal-once 1.5s ease-out 1.5s 1 forwards',
        'slide-in-right': 'slide-in-right 0.7s ease-out forwards',
        'slide': 'slide 20s linear infinite',
        'typing-text': 'typing-text steps(10, end) infinite',
        'caret': 'caret 1s step-end infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;
