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
  build: {
    outDir: 'dist',
    sourcemap: true,
    emptyOutDir: true,
    // Optimize chunk splitting
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-router': ['react-router-dom'],
          'vendor-state': ['zustand'],
          'vendor-three': ['three'],
          'vendor-socket': ['socket.io-client'],
          'vendor-http': ['axios'],
          'vendor-ui': ['lucide-react'],
          'core': ['@courseware/core', '@courseware/three-world'],
        },
        // Optimize chunk file names for caching
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          const ext = info[info.length - 1];
          if (/\.(png|jpe?g|gif|svg|webp|avif)$/.test(assetInfo.name)) {
            return `assets/images/[name]-[hash].${ext}`;
          }
          if (/\.(woff2?|eot|ttf|otf)$/.test(assetInfo.name)) {
            return `assets/fonts/[name]-[hash].${ext}`;
          }
          if (/\.css$/.test(assetInfo.name)) {
            return `assets/css/[name]-[hash].${ext}`;
          }
          return `assets/[ext]/[name]-[hash].${ext}`;
        },
      },
    },
    // Increase chunk size warning limit (Three.js is large)
    chunkSizeWarningLimit: 1000,
    // Minify with terser for better compression
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info', 'console.debug'],
      },
      format: {
        comments: false,
      },
    },
    // Enable CSS code splitting
    cssCodeSplit: true,
    // Generate manifest for asset mapping
    manifest: true,
  },
  base: '/',
  // 铜匠课件 HTML 静态目录：public/courses/<slug>.html 构建时原样拷进 dist/courses，nginx 直接 serve
  publicDir: 'public',
  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', 'zustand', 'three', 'socket.io-client', 'axios', 'lucide-react'],
    exclude: ['@courseware/core', '@courseware/three-world'],
  },
  // ESBuild optimization
  esbuild: {
    treeShaking: true,
    pure: ['console.log', 'console.info', 'console.debug'],
    legalComments: 'none',
  },
});
