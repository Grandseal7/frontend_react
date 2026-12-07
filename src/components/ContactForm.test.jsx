import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../test/server';
import ContactForm from './ContactForm';
import { renderWithProviders } from '../test/utils';

async function fill(user, quantity = '20') {
  await user.type(screen.getByLabelText('Имя / организация'), 'КХ «Береке»');
  await user.type(screen.getByLabelText('Email'), 'bereke@mail.kz');
  await user.clear(screen.getByLabelText(/объём/i));
  await user.type(screen.getByLabelText(/объём/i), quantity);
  await user.click(screen.getByRole('button', { name: 'Отправить заявку' }));
}

describe('ContactForm (оптовая заявка)', () => {
  test('поля нужных типов и связаны с подписями', () => {
    renderWithProviders(<ContactForm />);
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText('Телефон')).toHaveAttribute('type', 'tel');
    expect(screen.getByLabelText(/объём/i)).toHaveAttribute('min', '10');
    expect(screen.getByLabelText(/дата/i)).toHaveAttribute('type', 'date');
  });

  test('заявка принята (201) — номер заявки на странице', async () => {
    let sent;
    server.use(http.post('*/api/requests', async ({ request }) => {
      sent = await request.json();
      return HttpResponse.json({ id: 5, ...sent }, { status: 201 });
    }));
    const user = userEvent.setup();
    renderWithProviders(<ContactForm />);
    await fill(user);
    expect(await screen.findByRole('status')).toHaveTextContent('Заявка №5 принята!');
    expect(sent).toMatchObject({ name: 'КХ «Береке»', email: 'bereke@mail.kz', quantity: 20 });
  });

  test('сервер ответил 400 — текст ошибки', async () => {
    server.use(http.post('*/api/requests', () => HttpResponse.json(
      { error: 'Минимальный объём заказа — 10 кг', details: [{ field: 'quantity', message: 'Минимальный объём заказа — 10 кг' }] },
      { status: 400 })));
    const user = userEvent.setup();
    renderWithProviders(<ContactForm />);
    await fill(user, '15');
    expect(await screen.findByRole('alert')).toHaveTextContent('10 кг');
  });
});
