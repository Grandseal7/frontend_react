import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { configDefaults } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',              // браузерное окружение
    globals: true,                     // describe/test/expect без импорта
    setupFiles: './src/test/setup.js',
    css: false,
    // E2E (src/e2e) запускает Playwright, а не Vitest
    exclude: [...configDefaults.exclude, '**/e2e/**'],
    coverage: {
      include: ['src/**'],
      exclude: ['src/test/**', 'src/e2e/**', 'src/main.jsx'],
    },
  },
});
