import { http, HttpResponse } from 'msw';

// Формат ответов совпадает с agromarket-api (см. README API)
export const products = [
  { id: 1, name: 'Мёд гречишный', price: 3500, category: 'Мёд', unit: 'л', stock: 10, rating: 4.5, reviews_count: 2 },
  { id: 2, name: 'Картофель молодой', price: 250, category: 'Овощи', unit: 'кг', stock: 1, rating: null, reviews_count: 0 },
];

export const reviews = [
  { id: 11, productId: 1, buyerId: 7, author: 'Айгерим', rating: 5, text: 'Очень вкусный мёд', created_at: '2026-11-20T10:00:00Z' },
  { id: 12, productId: 1, buyerId: 8, author: 'Данияр', rating: 4, text: '', created_at: '2026-11-18T10:00:00Z' },
];

export const testUser = { id: 7, name: 'Айгерим', email: 'farmer@agro.kz', role: 'farmer' };

// '*' в начале — подходит любой адрес API (localhost:3000, Render ...)
export const handlers = [
  http.get('*/api/products', () => HttpResponse.json(products)),
  http.get('*/api/products/:id', ({ params }) => {
    const product = products.find((p) => String(p.id) === params.id);
    return product
      ? HttpResponse.json(product)
      : HttpResponse.json({ error: 'Товар не найден' }, { status: 404 });
  }),
  http.get('*/api/products/:id/reviews', ({ params }) =>
    HttpResponse.json(reviews.filter((r) => String(r.productId) === params.id))),

  http.post('*/api/auth/login', async ({ request }) => {
    const { email, password } = await request.json();
    if (password === 'secret123') {
      return HttpResponse.json({ token: 'test-token', user: { ...testUser, email } });
    }
    return HttpResponse.json({ error: 'Неверный e-mail или пароль' }, { status: 401 });
  }),
  http.get('*/api/auth/me', ({ request }) => (request.headers.get('Authorization')
    ? HttpResponse.json(testUser)
    : HttpResponse.json({ error: 'Требуется вход в систему' }, { status: 401 }))),

  http.get('*/api/orders/my', () => HttpResponse.json([])),
];
