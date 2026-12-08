// Список фермеров: загрузка, данные, пусто, ошибка
import { screen, within } from '@testing-library/react';
import { http, HttpResponse, delay } from 'msw';
import { server } from '../test/server';
import { renderWithProviders } from '../test/utils';
import FarmersPage from './FarmersPage';

describe('FarmersPage', () => {
  test('сначала «Загрузка...», затем карточки со ссылками на страницы фермеров', async () => {
    renderWithProviders(<FarmersPage />);
    expect(screen.getByText('Загрузка...')).toBeInTheDocument();

    const cards = await screen.findAllByTestId('farmer-card');
    expect(cards).toHaveLength(2);
    expect(within(cards[0]).getByRole('link', { name: 'Ержан' })).toHaveAttribute('href', '/farmers/3');
    expect(within(cards[0]).getByText('Акмолинская область')).toBeInTheDocument();
    expect(within(cards[0]).getByText('Товаров: 2')).toBeInTheDocument();
    expect(within(cards[1]).getByText('Нет отзывов')).toBeInTheDocument();
  });

  test('пустой список — «Фермеров пока нет»', async () => {
    server.use(http.get('*/api/farmers', () => HttpResponse.json([])));
    renderWithProviders(<FarmersPage />);
    expect(await screen.findByText('Фермеров пока нет.')).toBeInTheDocument();
  });

  test('ошибка сервера — сообщение в role="alert"', async () => {
    server.use(http.get('*/api/farmers', async () => {
      await delay(20);
      return HttpResponse.json({ error: 'Внутренняя ошибка сервера' }, { status: 500 });
    }));
    renderWithProviders(<FarmersPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось загрузить список фермеров');
  });
});
