import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../test/server';
import RegisterPage from './RegisterPage';
import { renderWithProviders } from '../test/utils';

async function fill(user) {
  await user.type(screen.getByLabelText('Имя'), 'Айгерим');
  await user.type(screen.getByLabelText(/e-mail/i), 'aigerim@mail.kz');
  await user.type(screen.getByLabelText(/пароль/i), 'qwerty123');
  await user.click(screen.getByRole('button', { name: /зарегистр/i }));
}

describe('RegisterPage', () => {
  test('сервер ответил 400 с details — текст ошибки поля на странице', async () => {
    server.use(http.post('*/api/auth/register', () => HttpResponse.json(
      { error: 'Ошибка валидации', details: [{ field: 'email', message: 'Некорректный e-mail' }] },
      { status: 400 })));
    const user = userEvent.setup();
    renderWithProviders(<RegisterPage />);
    await fill(user);
    expect(await screen.findByText('Некорректный e-mail')).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });

  test('e-mail занят (409) — понятное сообщение', async () => {
    server.use(http.post('*/api/auth/register', () => HttpResponse.json(
      { error: 'Такая запись уже существует' }, { status: 409 })));
    const user = userEvent.setup();
    renderWithProviders(<RegisterPage />);
    await fill(user);
    expect(await screen.findByRole('alert')).toHaveTextContent('Такая запись уже существует');
  });

  test('успешная регистрация — пользователь сразу вошёл', async () => {
    let sent;
    server.use(http.post('*/api/auth/register', async ({ request }) => {
      sent = await request.json();
      return HttpResponse.json(
        { token: 'new-token', user: { id: 9, name: 'Айгерим', email: 'aigerim@mail.kz', role: 'buyer' } },
        { status: 201 });
    }));
    const user = userEvent.setup();
    renderWithProviders(<RegisterPage />);
    await fill(user);
    await waitFor(() => expect(localStorage.getItem('token')).toBe('new-token'));
    expect(sent).toEqual({ name: 'Айгерим', email: 'aigerim@mail.kz', password: 'qwerty123' });
  });
});
