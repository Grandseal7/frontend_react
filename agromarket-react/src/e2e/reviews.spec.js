import { test, expect } from '@playwright/test';

// Главный путь фичи итогового проекта: купил → оставил отзыв → рейтинг виден
test('покупатель покупает товар и оставляет отзыв', async ({ page }) => {
  const email = `reviewer${Date.now()}@test.kz`;
  const text = `Отличный товар ${Date.now()}`;
  await page.goto('/register');
  await page.getByLabel('Имя').fill('E2E Рецензент');
  await page.getByLabel(/e-mail/i).fill(email);
  await page.getByLabel(/пароль/i).fill('12345678');
  await page.getByRole('button', { name: /зарегистр/i }).click();
  await expect(page.getByText('E2E Рецензент')).toBeVisible();

  await page.goto('/');
  const card = page.getByTestId('product-card')
    .filter({ has: page.getByRole('button', { name: 'В корзину', disabled: false }) })
    .first();
  const name = await card.getByRole('link').first().innerText();
  await card.getByRole('button', { name: 'В корзину' }).click();

  // до покупки сервер отзыв не примет
  await page.getByRole('link', { name, exact: true }).first().click();
  await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Оставить отзыв' }).click();
  await expect(page.getByRole('alert')).toContainText('только покупатель');

  // оформляем заказ
  await page.goto('/cart');
  await page.getByLabel(/адрес доставки/i).fill('Астана, ул. Женис, 62');
  await page.getByRole('button', { name: /оформить заказ/i }).click();
  await expect(page).toHaveURL(/\/orders\?created=\d+/);

  // теперь отзыв принимается
  await page.goto('/');
  await page.getByRole('link', { name, exact: true }).first().click();
  await page.getByLabel('Оценка').selectOption('5');
  await page.getByRole('textbox', { name: 'Отзыв' }).fill(text);
  await page.getByRole('button', { name: 'Оставить отзыв' }).click();
  await expect(page.getByRole('status')).toContainText('Отзыв опубликован');
  await expect(page.getByText(text)).toBeVisible();
});
