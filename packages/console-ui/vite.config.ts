import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@courseware/core': path.resolve(__dirname, '../core/src'),
      '@courseware/three-world': path.resolve(__dirname, '../three-world/src'),
    },
  },
  server: { port: 3000, host: true },
  build: { outDir: 'dist', sourcemap: true, emptyOutDir: true },
  base: '/',
});
