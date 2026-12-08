// Отзывы о фермере: список, гость, успешная отправка, ошибка 403, блокировка кнопки
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { server } from '../test/server';
import { renderWithProviders, loginAs } from '../test/utils';
import FarmerReviews from './FarmerReviews';

const buyer = { id: 9, name: 'Айгерим', email: 'aigerim@mail.kz', role: 'buyer' };

describe('FarmerReviews', () => {
  test('показывает отзывы о фермере', async () => {
    renderWithProviders(<FarmerReviews farmerId={3} />);
    const list = await screen.findByRole('list');
    expect(within(list).getByText('Всё свежее')).toBeInTheDocument();
    expect(within(list).getByLabelText('Оценка 4 из 5')).toBeInTheDocument();
  });

  test('гость видит «Войдите» вместо формы', async () => {
    renderWithProviders(<FarmerReviews farmerId={3} />);
    await screen.findByRole('list');
    expect(screen.queryByRole('form', { name: 'Отзыв о фермере' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Войдите' })).toHaveAttribute('href', '/login');
  });

  test('фермер не может оставить отзыв — формы нет', async () => {
    loginAs({ id: 4, name: 'Асель', email: 'asel@agro.kz', role: 'farmer' });
    renderWithProviders(<FarmerReviews farmerId={3} />);
    await screen.findByRole('list');
    expect(screen.queryByRole('form', { name: 'Отзыв о фермере' })).not.toBeInTheDocument();
  });

  test('покупатель отправляет только rating и text; пока идёт запрос — кнопка заблокирована', async () => {
    let sent;
    server.use(http.post('*/api/farmers/:id/reviews', async ({ request }) => {
      sent = await request.json();
      await delay(50);
      return HttpResponse.json(
        { id: 77, buyerId: buyer.id, author: buyer.name, ...sent, created_at: '2026-12-05T10:00:00Z' },
        { status: 201 });
    }));
    loginAs(buyer);
    const onChange = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<FarmerReviews farmerId={3} onChange={onChange} />);
    await screen.findByRole('list');

    await user.selectOptions(screen.getByLabelText('Оценка'), '5');
    await user.type(screen.getByLabelText('Отзыв'), 'Отличный фермер');
    await user.click(screen.getByRole('button', { name: 'Оставить отзыв' }));
    expect(screen.getByRole('button', { name: 'Отправляем…' })).toBeDisabled();

    expect(await screen.findByRole('status')).toHaveTextContent('Спасибо');
    expect(within(screen.getByRole('list')).getByText('Отличный фермер')).toBeInTheDocument();
    expect(sent).toEqual({ rating: 5, text: 'Отличный фермер' });
    expect(onChange).toHaveBeenCalled();
  });

  test('без заказа у фермера сервер отвечает 403 — текст ошибки в role="alert"', async () => {
    server.use(http.post('*/api/farmers/:id/reviews', () => HttpResponse.json(
      { error: 'Отзыв может оставить только покупатель этого фермера' }, { status: 403 })));
    loginAs(buyer);
    const user = userEvent.setup();
    renderWithProviders(<FarmerReviews farmerId={3} />);
    await screen.findByRole('list');

    await user.click(screen.getByRole('button', { name: 'Оставить отзыв' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('только покупатель этого фермера');
    expect(screen.getByRole('button', { name: 'Оставить отзыв' })).toBeEnabled();
  });
});
