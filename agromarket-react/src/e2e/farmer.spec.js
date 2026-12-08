import { test, expect } from '@playwright/test';

// Фермер из `npm run db:init` в agromarket-api; свои данные — через .env.e2e
const FARMER_EMAIL = process.env.E2E_FARMER_EMAIL || 'farmer@agro.kz';
const FARMER_PASSWORD = process.env.E2E_FARMER_PASSWORD || 'Farmer12345';

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel(/e-mail/i).fill(FARMER_EMAIL);
  await page.getByLabel(/пароль/i).fill(FARMER_PASSWORD);
  await page.getByRole('button', { name: /войти/i }).click();
  await expect(page.getByRole('button', { name: /выйти/i })).toBeVisible();
});

test('фермер добавляет товар, и он появляется в каталоге', async ({ page }) => {
  const name = `Тестовый мёд ${Date.now()}`;
  await page.goto('/farmer');
  await page.getByLabel('Название').fill(name);
  await page.getByLabel('Категория').fill('Мёд');
  await page.getByLabel(/цена/i).fill('2500');
  await page.getByRole('button', { name: 'Добавить' }).click();
  await expect(page.getByRole('status')).toContainText('добавлен');

  await page.goto('/');
  await expect(page.getByRole('link', { name })).toBeVisible();

  // тест убирает за собой: удаляем товар через интерфейс
  await page.goto('/farmer');
  await page.getByRole('button', { name: `Удалить ${name}` }).click();
  await expect(page.getByRole('button', { name: `Удалить ${name}` })).toHaveCount(0);
  await page.goto('/');
  await expect(page.getByRole('link', { name })).toHaveCount(0);
});

test('цена -500 не принимается', async ({ page }) => {
  const name = `Брак ${Date.now()}`;
  await page.goto('/farmer');
  await page.getByLabel('Название').fill(name);
  const price = page.getByLabel(/цена/i);
  await price.fill('-500');
  await page.getByRole('button', { name: 'Добавить' }).click();
  // Ошибку показывает браузер (min="1"): запрос даже не уходит на сервер.
  // Сервер (zod) защищает от запросов в обход формы — это проверяет компонентный тест.
  expect(await price.evaluate((el) => el.validity.rangeUnderflow)).toBe(true);
  await expect(page.getByRole('status')).toHaveCount(0);
});
