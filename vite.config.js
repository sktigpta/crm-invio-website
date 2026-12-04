import { readFileSync } from 'node:fs';
import process from 'node:process';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const packageJson = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
// VITE_APP_VERSION env (e.g. Vercel) wins when set; otherwise fall back to package.json.
const APP_VERSION = process.env.VITE_APP_VERSION || packageJson.version || '1.1.0';

export default defineConfig({
  plugins: [
    react(),
  ],
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(APP_VERSION),
  },
  base: '/',
  server: {
    port: 7496,
    proxy: {
      '/api': {
        target: process.env.VITE_BACKEND_PORT
          ? `http://localhost:${process.env.VITE_BACKEND_PORT}`
          : process.env.BACKEND_PORT
            ? `http://localhost:${process.env.BACKEND_PORT}`
            : 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 7496,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/react-router')) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/react-icons')) {
            return 'icons-vendor';
          }
        },
      },
    },
  },
});
