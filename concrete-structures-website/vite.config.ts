import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: 'jsdom',
    setupFiles: './tests/int/setupTests.ts',
    globals: true, // use describe/it/expect without imports
    css: false,
    coverage: {
      provider: 'v8', // uses @vitest/coverage-v8
      reporter: ['text', 'text-summary', 'html', 'lcov'],
      reportsDirectory: './coverage',
      all: false, // include untested files in the report
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'node_modules/**',
        'tests/**',
        'vite.config.*',
        '**/*.d.ts',
        '.next/**',
        '.vscode/**',
        'coverage/**',
        'src/app/(frontend)/**',
        'src/app/(payload)/**',
        ''
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 70,
        statements: 80,
      },
      // Optional niceties:
      // reportOnFailure: true, // print coverage summary when tests fail
      // skipFull: false,       // set true to skip files with 100% coverage in report
    },
  },
  resolve: {
    alias: { '@': '/src' }, // only needed if you don’t use tsconfig paths
  },
});
