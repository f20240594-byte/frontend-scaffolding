import type { TemplateContext } from '../utils/templates.js';

export function generateVitestConfig(context: TemplateContext): string {
  return `import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    globals: true,
    testTimeout: 10000,

    include: ['**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    exclude: ['dist', 'node_modules', '.idea', '.git', '.cache'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      exclude: [
        'node_modules/**',
        'dist/**',
        'tests/**',
        '**/setup.ts',
        '**/vite.config.ts',
        '**/vitest.config.ts',
        '**/*.d.ts',
        '**/types/**',
        '**/interfaces/**',
        '**/constants/**',
        '**/styles/**',
        '**/assets/**',
        '**/public/**',
        '**/index.html',
        '**/tsconfig*.json',
      ],
      thresholds: {
        statements: 60,
        branches: 55,
        functions: 60,
        lines: 60,
        perFile: false,
        autoUpdate: false,
      },
    },
  },
});
`;
}
