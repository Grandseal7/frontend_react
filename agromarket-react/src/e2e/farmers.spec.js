import { test, expect } from '@playwright/test';

test('@smoke главная → «Фермеры» → страница фермера с товарами', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Основное меню' }).getByRole('link', { name: 'Фермеры' }).click();
  await expect(page).toHaveURL(/\/farmers$/);
  await expect(page.getByRole('heading', { name: 'Фермеры', level: 1 })).toBeVisible();

  const card = page.getByTestId('farmer-card').first();
  const name = await card.getByRole('link').innerText();
  await card.getByRole('link').click();

  await expect(page).toHaveURL(/\/farmers\/\d+/);
  await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Отзывы о фермере' })).toBeVisible();
});

test('фильтр по категории на странице фермера попадает в адрес и сужает список', async ({ page }) => {
  await page.goto('/farmers');
  await page.getByTestId('farmer-card').first().getByRole('link').click();
  await expect(page.getByTestId('product-card').first()).toBeVisible();
  const all = await page.getByTestId('product-card').count();

  const filter = page.getByRole('group', { name: 'Категории' });
  const categoryButton = filter.getByRole('button').nth(1);
  const label = await categoryButton.innerText();
  const count = Number(label.match(/\((\d+)\)/)[1]);
  await categoryButton.click();

  await expect(page).toHaveURL(/category=/);
  await expect(page.getByTestId('product-card')).toHaveCount(count);
  expect(count).toBeLessThanOrEqual(all);
});

test('гость видит приглашение войти вместо формы отзыва о фермере', async ({ page }) => {
  await page.goto('/farmers');
  await page.getByTestId('farmer-card').first().getByRole('link').click();
  await expect(page.getByText('чтобы оставить отзыв о фермере')).toBeVisible();
  await expect(page.getByRole('form', { name: 'Отзыв о фермере' })).toHaveCount(0);
});
