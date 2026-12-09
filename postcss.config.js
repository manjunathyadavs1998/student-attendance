// Vite runs every imported .css file through PostCSS using this config.
// - tailwindcss: expands @tailwind / @apply / theme() into real CSS
// - autoprefixer: adds vendor prefixes (-webkit-…) where browsers still need them
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
