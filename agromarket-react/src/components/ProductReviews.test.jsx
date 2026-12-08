// Отзывы — компонентные тесты фичи итогового проекта (MSW: успех, ошибка, пусто, загрузка)
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { server } from '../test/server';
import ProductReviews from './ProductReviews';
import { renderWithProviders, loginAs } from '../test/utils';

const buyer = { id: 9, name: 'Ержан', email: 'erzhan@mail.kz', role: 'buyer' };

describe('ProductReviews', () => {
  test('показывает отзывы: автор, оценка, текст', async () => {
    renderWithProviders(<ProductReviews productId={1} />);
    const list = await screen.findByRole('list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(within(list).getByText('Очень вкусный мёд')).toBeInTheDocument();
    expect(within(list).getByLabelText('Оценка 5 из 5')).toBeInTheDocument();
  });

  test('пока грузится — «Загрузка отзывов», затем «Отзывов пока нет»', async () => {
    server.use(http.get('*/api/products/:id/reviews', async () => {
      await delay(100);
      return HttpResponse.json([]);
    }));
    renderWithProviders(<ProductReviews productId={2} />);
    expect(screen.getByText(/загрузка отзывов/i)).toBeInTheDocument();
    expect(await screen.findByText(/отзывов пока нет/i)).toBeInTheDocument();
  });

  test('гость видит ссылку «Войдите» вместо формы', async () => {
    renderWithProviders(<ProductReviews productId={1} />);
    await screen.findByRole('list');
    expect(screen.queryByRole('form', { name: 'Новый отзыв' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Войдите' })).toHaveAttribute('href', '/login');
  });

  test('успешный отзыв: на сервер ушли rating и text, отзыв появился в списке', async () => {
    let sent;
    server.use(http.post('*/api/products/:id/reviews', async ({ request }) => {
      sent = await request.json();
      return HttpResponse.json(
        { id: 99, productId: 1, buyerId: buyer.id, author: buyer.name, ...sent, created_at: '2026-12-04T10:00:00Z' },
        { status: 201 });
    }));
    loginAs(buyer);
    const onChange = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<ProductReviews productId={1} onChange={onChange} />);
    await screen.findByRole('list');
    await user.selectOptions(screen.getByLabelText('Оценка'), '4');
    await user.type(screen.getByLabelText('Отзыв'), 'Хороший, но дорогой');
    await user.click(screen.getByRole('button', { name: 'Оставить отзыв' }));

    expect(await screen.findByRole('status')).toHaveTextContent(/отзыв опубликован/i);
    expect(sent).toEqual({ rating: 4, text: 'Хороший, но дорогой' });
    expect(screen.getByText('Хороший, но дорогой')).toBeInTheDocument();
    expect(screen.queryByRole('form', { name: 'Новый отзыв' })).not.toBeInTheDocument(); // второй отзыв нельзя
    expect(onChange).toHaveBeenCalledOnce();
  });

  test('не покупал товар (403) — понятное сообщение сервера', async () => {
    server.use(http.post('*/api/products/:id/reviews', () => HttpResponse.json(
      { error: 'Отзыв может оставить только покупатель этого товара' }, { status: 403 })));
    loginAs(buyer);
    const user = userEvent.setup();
    renderWithProviders(<ProductReviews productId={1} />);
    await screen.findByRole('list');
    await user.click(screen.getByRole('button', { name: 'Оставить отзыв' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Отзыв может оставить только покупатель этого товара');
  });

  test('ошибка загрузки — role="alert"', async () => {
    server.use(http.get('*/api/products/:id/reviews', () => HttpResponse.json({ error: 'x' }, { status: 500 })));
    renderWithProviders(<ProductReviews productId={1} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось загрузить отзывы');
  });

  test('автор может удалить свой отзыв', async () => {
    server.use(http.delete('*/api/reviews/:id', () => new HttpResponse(null, { status: 204 })));
    loginAs({ id: 7, name: 'Айгерим', email: 'a@mail.kz', role: 'buyer' });
    const user = userEvent.setup();
    renderWithProviders(<ProductReviews productId={1} />);
    await screen.findByRole('list');
    const buttons = screen.getAllByRole('button', { name: 'Удалить отзыв' });
    expect(buttons).toHaveLength(1); // чужой отзыв удалить нельзя
    await user.click(buttons[0]);
    await waitFor(() => expect(screen.queryByText('Очень вкусный мёд')).not.toBeInTheDocument());
  });
});
