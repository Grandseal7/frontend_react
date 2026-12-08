import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.BASE_URL || 'http://localhost:5173';
const isRemote = Boolean(process.env.BASE_URL);

export default defineConfig({
  testDir: './src/e2e',
  timeout: isRemote ? 90_000 : 30_000,   // бесплатный Render просыпается до минуты
  expect: { timeout: isRemote ? 30_000 : 5_000 },
  retries: process.env.CI ? 2 : 0,
  workers: 1,                            // сценарии пишут в одну базу — по очереди
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'on-first-retry',             // запись шагов при повторе
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // локально Playwright сам поднимет Vite; для продакшена (BASE_URL) — нет
  webServer: isRemote ? undefined : {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
  },
});
