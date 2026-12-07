import { test, expect } from '@playwright/test';

test('новый покупатель регистрируется и видит своё имя', async ({ page }) => {
  const email = `e2e${Date.now()}@test.kz`; // уникальный, тест можно повторять
  await page.goto('/register');
  await page.getByLabel('Имя').fill('E2E Тестов');
  await page.getByLabel(/e-mail/i).fill(email);
  await page.getByLabel(/пароль/i).fill('12345678');
  await page.getByRole('button', { name: /зарегистр/i }).click();
  await expect(page.getByText('E2E Тестов')).toBeVisible(); // имя в шапке
});

test('неверный пароль — ошибка, остаёмся на странице входа', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel(/e-mail/i).fill('nobody@test.kz');
  await page.getByLabel(/пароль/i).fill('wrong-password');
  await page.getByRole('button', { name: /войти/i }).click();
  await expect(page.getByText(/неверный/i)).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
});

test('гость открывает /admin — его перекидывает на /login', async ({ page }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/login/);
});
