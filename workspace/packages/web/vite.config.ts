import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// Build trafia do packages/web/dist i jest serwowany przez backend (ADR 0002).
export default defineConfig({
  // Frontend bundluje `@warcaby/core` ze ŹRÓDEŁ TS (alias), niezależnie od tego,
  // że pakiet w runtime `node` (serwer) wskazuje na `dist` — bundler i tak
  // kompiluje źródła, więc `dev`/`build` nie wymagają wcześniejszego builda core.
  resolve: {
    alias: {
      '@warcaby/core': fileURLToPath(
        new URL('../core/src/index.ts', import.meta.url),
      ),
    },
  },
  server: {
    port: 5173,
    // Proxy do backendu reguł w dev (endpointy dołączą w 000008).
    proxy: {
      '/api': 'http://localhost:3000',
      '/healthz': 'http://localhost:3000',
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
