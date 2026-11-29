import { defineConfig } from 'vitest/config';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    globals: true,
    root: __dirname,
    deps: {
      inline: ['@courseware/core'],
    },
  },
  resolve: {
    alias: {
      '@courseware/core': path.resolve(__dirname, './dist'),
    },
  },
});
