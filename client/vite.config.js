import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/v1': { target: 'http://localhost:3000', changeOrigin: true },
    },
  },
  build: {
    rollupOptions: {
      onwarn(warning, defaultHandler) {
        const fromZod = /node_modules[\\/]zod[\\/]v4[\\/]/.test(
          warning.id ?? '',
        );
        if (warning.code === 'INVALID_ANNOTATION' && fromZod) return;
        defaultHandler(warning);
      },
    },
  },
  test: {
    environment: 'jsdom',
    environmentOptions: { jsdom: { url: 'http://localhost/' } },
    setupFiles: './src/test/setup.js',
    coverage: { reporter: ['text', 'html'] },
  },
});
