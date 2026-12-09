import type { Config } from 'tailwindcss';

export default {
  // Tailwind scans these files for class names and generates CSS only for the ones it finds.
  // A class built dynamically (`'bg-' + color`) won't be found: always write full class names.
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // Design tokens (colours, radius, shadow, font) are added in later PRs (06, 07).
    extend: {},
  },
  plugins: [],
} satisfies Config;
