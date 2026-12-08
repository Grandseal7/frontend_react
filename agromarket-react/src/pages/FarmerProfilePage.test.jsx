// Страница фермера: профиль, фильтр по категории через ?category=, 404, форма профиля
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { server } from '../test/server';
import { renderWithProviders, loginAs } from '../test/utils';
import FarmerProfilePage from './FarmerProfilePage';

function renderAt(route) {
  return renderWithProviders(
    <Routes>
      <Route path="/farmers/:id" element={<FarmerProfilePage />} />
    </Routes>,
    { route },
  );
}

describe('FarmerProfilePage', () => {
  test('показывает профиль, категории и все товары фермера', async () => {
    renderAt('/farmers/3');
    expect(await screen.findByRole('heading', { level: 1, name: 'Ержан' })).toBeInTheDocument();
    expect(screen.getByText('Пасека и огород под Астаной')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Мёд (1)' })).toBeInTheDocument();
    expect(await screen.findAllByTestId('product-card')).toHaveLength(2);
    expect(await screen.findByText('Всё свежее')).toBeInTheDocument();
  });

  test('категория из адреса (?category=) отправляется на сервер и фильтрует товары', async () => {
    const requested = [];
    server.use(http.get('*/api/farmers/:id/products', ({ request }) => {
      const category = new URL(request.url).searchParams.get('category');
      requested.push(category);
      return HttpResponse.json(category === 'Мёд'
        ? [{ id: 1, name: 'Мёд гречишный', price: 3500, category: 'Мёд', stock: 10 }]
        : [{ id: 1, name: 'Мёд гречишный', price: 3500, category: 'Мёд', stock: 10 },
          { id: 2, name: 'Картофель молодой', price: 250, category: 'Овощи', stock: 1 }]);
    }));
    const user = userEvent.setup();
    renderAt('/farmers/3?category=Мёд');

    await waitFor(() => expect(screen.getAllByTestId('product-card')).toHaveLength(1));
    expect(requested).toContain('Мёд');
    expect(screen.getByRole('button', { name: 'Мёд (1)' })).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: 'Все (2)' }));
    await waitFor(() => expect(screen.getAllByTestId('product-card')).toHaveLength(2));
  });

  test('несуществующий фермер — «Фермер не найден»', async () => {
    renderAt('/farmers/999');
    expect(await screen.findByRole('heading', { name: 'Фермер не найден' })).toBeInTheDocument();
  });

  test('чужой профиль нельзя править: форма есть только у самого фермера', async () => {
    loginAs({ id: 4, name: 'Асель', email: 'asel@agro.kz', role: 'farmer' });
    renderAt('/farmers/3');
    await screen.findByRole('heading', { level: 1, name: 'Ержан' });
    expect(screen.queryByRole('form', { name: 'Мой профиль' })).not.toBeInTheDocument();
  });

  test('фермер сохраняет свой профиль через PUT /farmers/me', async () => {
    let sent;
    server.use(http.put('*/api/farmers/me', async ({ request }) => {
      sent = await request.json();
      return HttpResponse.json({ id: 3, name: 'Ержан', ...sent });
    }));
    loginAs({ id: 3, name: 'Ержан', email: 'farmer@agro.kz', role: 'farmer' });
    const user = userEvent.setup();
    renderAt('/farmers/3');

    const region = await screen.findByLabelText('Регион');
    await user.clear(region);
    await user.type(region, 'Костанай');
    await user.click(screen.getByRole('button', { name: 'Сохранить профиль' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Профиль сохранён');
    expect(sent).toEqual({ bio: 'Пасека и огород под Астаной', region: 'Костанай' });
    expect(screen.getAllByText('Костанай').length).toBeGreaterThan(0);
  });
});
