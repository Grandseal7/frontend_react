import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { server } from '../test/server';
import OrdersPage from './OrdersPage';
import { renderWithProviders } from '../test/utils';

const orders = [
  {
    id: 42, status: 'new', total: 7000, address: 'Астана, ул. Женис, 62', created_at: '2026-12-01T10:00:00Z',
    items: [{ productId: 1, name: 'Мёд гречишный', quantity: 2, price: 3500 }],
  },
  {
    id: 41, status: 'cancelled', total: 250, address: 'Астана', created_at: '2026-11-30T10:00:00Z',
    items: [{ productId: 2, name: 'Картофель молодой', quantity: 1, price: 250 }],
  },
];

describe('OrdersPage', () => {
  test('показывает заказы и сообщение о только что оформленном', async () => {
    server.use(http.get('*/api/orders/my', () => HttpResponse.json(orders)));
    renderWithProviders(<OrdersPage />, { route: '/orders?created=42' });
    expect(screen.getByRole('status')).toHaveTextContent('Заказ №42 оформлен');
    const first = await screen.findByRole('article', { name: 'Заказ №42' });
    expect(within(first).getByText(/Мёд гречишный × 2/)).toBeInTheDocument();
    expect(within(first).getByText('Новый')).toBeInTheDocument();
  });

  test('отменить можно только новый заказ; после отмены статус меняется', async () => {
    let cancelledId;
    server.use(
      http.get('*/api/orders/my', () => HttpResponse.json(orders)),
      http.post('*/api/orders/:id/cancel', ({ params }) => {
        cancelledId = params.id;
        return HttpResponse.json({ id: Number(params.id), status: 'cancelled' });
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<OrdersPage />, { route: '/orders' });
    await screen.findByRole('article', { name: 'Заказ №42' });
    expect(screen.queryByRole('button', { name: 'Отменить заказ №41' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Отменить заказ №42' }));
    await waitFor(() => expect(cancelledId).toBe('42'));
    const first = screen.getByRole('article', { name: 'Заказ №42' });
    expect(await within(first).findByText('Отменён')).toBeInTheDocument();
    expect(within(first).queryByRole('button')).not.toBeInTheDocument();
  });

  test('пока грузится — «Загрузка», затем пустой список', async () => {
    server.use(http.get('*/api/orders/my', async () => {
      await delay(100);
      return HttpResponse.json([]);
    }));
    renderWithProviders(<OrdersPage />, { route: '/orders' });
    expect(screen.getByText(/загрузка/i)).toBeInTheDocument();
    expect(await screen.findByText(/заказов пока нет/i)).toBeInTheDocument();
  });

  test('ошибка сервера — сообщение в role="alert"', async () => {
    server.use(http.get('*/api/orders/my', () => HttpResponse.json({ error: 'boom' }, { status: 500 })));
    renderWithProviders(<OrdersPage />, { route: '/orders' });
    expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось загрузить заказы');
  });

  test('чужой или уже отменённый заказ (409) — текст ошибки сервера', async () => {
    server.use(
      http.get('*/api/orders/my', () => HttpResponse.json(orders)),
      http.post('*/api/orders/:id/cancel', () =>
        HttpResponse.json({ error: 'Заказ уже нельзя отменить' }, { status: 409 })),
    );
    const user = userEvent.setup();
    renderWithProviders(<OrdersPage />, { route: '/orders' });
    await user.click(await screen.findByRole('button', { name: 'Отменить заказ №42' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Заказ уже нельзя отменить');
  });
});
