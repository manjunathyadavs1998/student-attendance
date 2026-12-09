import type { Config } from 'tailwindcss';
import defaultTheme from 'tailwindcss/defaultTheme';

/** Map a CSS variable holding an "R G B" triplet to a colour that supports opacity modifiers. */
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  // Tailwind scans these files for class names and generates CSS only for the ones it finds.
  // A class built dynamically (`'bg-' + color`) won't be found: always write full class names.
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // `font-sans` is what Preflight applies to <html>, so this sets the font app-wide.
      // Fallbacks (Tailwind's system stack) render if Google Fonts is slow or blocked.
      fontFamily: {
        sans: ['"Google Sans"', ...defaultTheme.fontFamily.sans],
      },
      // Semantic colour tokens; values live in src/styles/index.css (:root).
      // Each becomes bg-*, text-*, border-*, ring-*, fill-*, stroke-* … e.g. bg-brand/10.
      colors: {
        canvas: token('canvas'),
        surface: {
          DEFAULT: token('surface'), // bg-surface
          2: token('surface-2'), // bg-surface-2
        },
        line: token('line'),
        t1: token('t1'),
        t2: token('t2'),
        t3: token('t3'),
        brand: token('brand'),
        'nav-active': token('nav-active'),
        present: { DEFAULT: token('present'), strong: token('present-strong') },
        absent: { DEFAULT: token('absent'), strong: token('absent-strong') },
        late: { DEFAULT: token('late'), strong: token('late-strong') },
      },
      borderRadius: {
        // shadcn/ui convention: one --radius, the rest derived from it
        lg: 'var(--radius)', // 12px
        md: 'calc(var(--radius) - 2px)', // 10px
        sm: 'calc(var(--radius) - 4px)', // 8px
      },
      boxShadow: {
        // very soft card elevation from the mockup
        card: '0 1px 2px rgb(16 24 40 / 0.04), 0 1px 3px rgb(16 24 40 / 0.06)',
      },
    },
  },
  plugins: [],
} satisfies Config;
