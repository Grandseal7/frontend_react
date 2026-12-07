import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../test/server';
import AddProductForm from './AddProductForm';
import { renderWithProviders } from '../test/utils';

describe('AddProductForm', () => {
  test('сервер отклонил цену -500 (400) — сообщение «Цена должна быть больше 0»', async () => {
    server.use(http.post('*/api/products', () => HttpResponse.json(
      { error: 'Цена должна быть больше 0', details: [{ field: 'price', message: 'Цена должна быть больше 0' }] },
      { status: 400 })));
    renderWithProviders(<AddProductForm />);
    fireEvent.change(screen.getByLabelText('Название'), { target: { value: 'Мёд' } });
    fireEvent.change(screen.getByLabelText(/цена/i), { target: { value: '-500' } });
    // submit напрямую — в обход браузерной проверки min="1": проверяем именно серверную защиту
    fireEvent.submit(screen.getByRole('form', { name: 'Новый товар' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Цена должна быть больше 0');
  });

  test('браузер тоже не пропустит -500: у поля цены type="number" и min="1"', () => {
    renderWithProviders(<AddProductForm />);
    const price = screen.getByLabelText(/цена/i);
    expect(price).toHaveAttribute('type', 'number');
    expect(price).toHaveAttribute('min', '1');
    expect(price).toBeRequired();
  });

  test('успешное добавление: цена и остаток уходят числами, onAdded получает товар', async () => {
    let sent;
    server.use(http.post('*/api/products', async ({ request }) => {
      sent = await request.json();
      return HttpResponse.json({ id: 10, ...sent }, { status: 201 });
    }));
    const onAdded = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<AddProductForm onAdded={onAdded} />);
    await user.type(screen.getByLabelText('Название'), 'Сыр');
    await user.type(screen.getByLabelText(/цена/i), '3200');
    await user.clear(screen.getByLabelText('Остаток'));
    await user.type(screen.getByLabelText('Остаток'), '7');
    await user.click(screen.getByRole('button', { name: 'Добавить' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Товар «Сыр» добавлен');
    expect(sent).toMatchObject({ name: 'Сыр', price: 3200, stock: 7 });
    expect(onAdded).toHaveBeenCalledWith(expect.objectContaining({ id: 10, name: 'Сыр' }));
  });
});
