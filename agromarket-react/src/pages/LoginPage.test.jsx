import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { server } from '../test/server';
import LoginPage from './LoginPage';
import { renderWithProviders } from '../test/utils';

async function fillAndSubmit(user, email, password) {
  await user.type(screen.getByLabelText(/e-mail/i), email);
  await user.type(screen.getByLabelText(/пароль/i), password);
  await user.click(screen.getByRole('button', { name: /войти/i }));
}

describe('LoginPage', () => {
  test('поля связаны с подписями', () => {
    renderWithProviders(<LoginPage />);
    expect(screen.getByLabelText(/e-mail/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/пароль/i)).toHaveAttribute('type', 'password');
  });

  test('пользователь может ввести данные', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);
    await user.type(screen.getByLabelText(/e-mail/i), 'farmer@agro.kz');
    expect(screen.getByLabelText(/e-mail/i)).toHaveValue('farmer@agro.kz');
  });

  test('успешный вход сохраняет токен', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);
    await fillAndSubmit(user, 'farmer@agro.kz', 'secret123');
    await waitFor(() => expect(localStorage.getItem('token')).toBe('test-token'));
    expect(JSON.parse(localStorage.getItem('user')).name).toBe('Айгерим');
  });

  test('неверный пароль (401) — текст ошибки с сервера', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);
    await fillAndSubmit(user, 'farmer@agro.kz', 'wrong');
    expect(await screen.findByText('Неверный e-mail или пароль')).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });

  test('слишком много попыток (429) — сообщение из ответа', async () => {
    server.use(http.post('*/api/auth/login', () => HttpResponse.json(
      { error: 'Слишком много попыток. Попробуйте через 15 минут' },
      { status: 429 })));
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);
    await fillAndSubmit(user, 'farmer@agro.kz', 'secret123');
    expect(await screen.findByText(/слишком много попыток/i)).toBeInTheDocument();
  });

  test('пока запрос идёт, кнопка «Войти» неактивна (второй клик не шлёт запрос)', async () => {
    let calls = 0;
    server.use(http.post('*/api/auth/login', async () => {
      calls += 1;
      await delay(200);
      return HttpResponse.json({ token: 'test-token', user: { id: 1, name: 'А', role: 'buyer' } });
    }));
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);
    await fillAndSubmit(user, 'farmer@agro.kz', 'secret123');
    const button = screen.getByRole('button', { name: /войти/i });
    expect(button).toBeDisabled();
    await user.click(button);
    await waitFor(() => expect(localStorage.getItem('token')).toBe('test-token'));
    expect(calls).toBe(1);
  });
});
