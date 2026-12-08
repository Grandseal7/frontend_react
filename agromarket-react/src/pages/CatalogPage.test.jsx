import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { server } from '../test/server';
import CatalogPage from './CatalogPage';
import { renderWithProviders } from '../test/utils';

describe('CatalogPage', () => {
  test('показывает товары из API', async () => {
    renderWithProviders(<CatalogPage />);
    expect(await screen.findByText('Мёд гречишный')).toBeInTheDocument();
    expect(screen.getByText('Картофель молодой')).toBeInTheDocument();
  });

  test('пока данные грузятся — индикатор загрузки', async () => {
    server.use(http.get('*/api/products', async () => {
      await delay(200);
      return HttpResponse.json([]);
    }));
    renderWithProviders(<CatalogPage />);
    expect(screen.getByText(/загрузка/i)).toBeInTheDocument();
    expect(await screen.findByText(/товаров пока нет/i)).toBeInTheDocument();
  });

  test('пустой каталог — понятное сообщение', async () => {
    server.use(http.get('*/api/products', () => HttpResponse.json([])));
    renderWithProviders(<CatalogPage />);
    expect(await screen.findByText(/товаров пока нет/i)).toBeInTheDocument();
  });

  test('сервер упал (500) — сообщение об ошибке, а не белый экран', async () => {
    server.use(http.get('*/api/products', () =>
      HttpResponse.json({ error: 'Internal' }, { status: 500 })));
    renderWithProviders(<CatalogPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/не удалось загрузить/i);
  });

  test('поиск фильтрует каталог на лету, без повторных запросов', async () => {
    let calls = 0;
    server.use(http.get('*/api/products', () => {
      calls += 1;
      return HttpResponse.json([
        { id: 1, name: 'Мёд гречишный', price: 3500, stock: 3 },
        { id: 3, name: 'Молоко фермерское', price: 600, stock: 3 },
      ]);
    }));
    const user = userEvent.setup();
    renderWithProviders(<CatalogPage />);
    await screen.findByText('Мёд гречишный');
    await user.type(screen.getByRole('searchbox', { name: /поиск товара/i }), 'МОЛ');
    expect(screen.getByText('Молоко фермерское')).toBeInTheDocument();
    expect(screen.queryByText('Мёд гречишный')).not.toBeInTheDocument();
    expect(calls).toBe(1);
  });
});
