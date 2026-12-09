import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  // @vitejs/plugin-react adds React Fast Refresh: editing a component hot-swaps it
  // in the browser while keeping its state (no full page reload).
  // v5 uses Babel (pure JS); see docs/ROADMAP.md 02a for why we avoid native bindings.
  plugins: [react()],
});
