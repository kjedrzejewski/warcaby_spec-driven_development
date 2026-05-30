import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Jednolity test-runner dla całego monorepo (core/server/web).
export default defineConfig({
  // `@warcaby/core` w runtime (`node`) wskazuje na zbudowany `dist` (patrz
  // packages/core/package.json), ale testy mają działać na ŹRÓDŁACH TS bez
  // wymogu builda — alias kieruje bare-import wprost do `src` (deterministycznie).
  resolve: {
    alias: {
      '@warcaby/core': fileURLToPath(
        new URL('./packages/core/src/index.ts', import.meta.url),
      ),
    },
  },
  test: {
    include: ['packages/**/*.{test,spec}.ts'],
    environment: 'node',
    globals: false,
  },
});
