import { fileURLToPath } from 'node:url';

import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    react(),
    // Redraws only what changed. Without it a click that changes the address draws the whole page again.
    babel({ include: [/\/src\/.*\.tsx?$/], presets: [reactCompilerPreset()] }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['src/testing/setup.ts'],
    // Actual's own code starts slowly while the other tests run.
    hookTimeout: 40_000,
    // Tests of whole pages take several seconds on a busy computer.
    testTimeout: 60_000,
    include: ['src/**/*.test.{ts,tsx}', 'lint/**/*.test.ts'],
  },
});
