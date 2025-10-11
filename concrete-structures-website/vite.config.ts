import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: 'jsdom',
    setupFiles: './tests/int/setupTests.ts',
    globals: true, // so you can use "describe/it/expect" without imports
    css: false
  },
  resolve: {
    alias: { '@': '/src' } // only needed if you don’t use tsconfig paths
  }
});