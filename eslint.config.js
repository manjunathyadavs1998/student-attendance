import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// ESLint "flat config": an array of config objects, applied in order (later wins).
export default defineConfig([
  globalIgnores(['dist', 'coverage', 'public/mockServiceWorker.js']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      // Rules of Hooks + exhaustive deps + React Compiler-aware checks (purity, refs in render…)
      reactHooks.configs.flat.recommended,
      // Fast Refresh only preserves state when a file exports components only
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    // shadcn/ui files conventionally export helpers next to the component
    // (buttonVariants, badgeVariants…). Editing them just triggers a full reload
    // instead of Fast Refresh, which is fine for these rarely-edited primitives.
    files: ['src/components/ui/**/*.tsx'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  // Must be last: turns off stylistic rules that would fight with Prettier.
  prettier,
]);
