import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// SwiftIQ — Vite configuration
// The dev-proxy rewrites /api/* → backend for local development.
// In Docker, VITE_API_URL is set to the backend service URL at build time.

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
        },
      },
    },
  },
});
