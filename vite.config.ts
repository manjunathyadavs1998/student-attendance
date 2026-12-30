import { localApi } from './server/localApi';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';

// https://vite.dev/config/
export default defineConfig({
  // @vitejs/plugin-react adds React Fast Refresh: editing a component hot-swaps it
  // in the browser while keeping its state (no full page reload).
  // v5 uses Babel (pure JS); see docs/ROADMAP.md 02a for why we avoid native bindings.
  plugins: [
    react(),
    {
      name: 'attendly-local-api',
      configureServer(server) {
        server.middlewares.use(localApi());
      },
      configurePreviewServer(server) {
        server.middlewares.use(localApi());
      },
    },
  ],
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.attendly.local*'] },
    watch: { ignored: ['**/.attendly.local*'] },
  },
  test: {
    // jsdom = a simulated browser DOM running in Node, so components can render in tests
    environment: 'jsdom',
    // runs before every test file (jest-dom matchers + automatic cleanup)
    setupFiles: ['./src/test/setup.ts'],
    // we import describe/it/expect explicitly from 'vitest' rather than using globals
    globals: false,
  },
  resolve: {
    // `@/…` → `src/…` (mirrors `paths` in tsconfig.json)
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
