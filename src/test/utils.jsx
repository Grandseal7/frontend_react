import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { server } from './server';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';

export function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <CartProvider>{ui}</CartProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

// Вошедший пользователь для тестов: токен + данные в localStorage (как после входа),
// а GET /api/auth/me отвечает этим же пользователем
export function loginAs(user) {
  localStorage.setItem('token', 'test-token');
  localStorage.setItem('user', JSON.stringify(user));
  server.use(http.get('*/api/auth/me', () => HttpResponse.json(user)));
}
