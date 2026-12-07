'use server';

import { revalidatePath } from 'next/cache';
import { SERVER_API_URL } from '@/lib/api';

// prevState — предыдущий результат (нужен для хука useActionState)
export async function submitOrder(prevState, formData) {
  const payload = {
    product_id: formData.get('product_id') ? Number(formData.get('product_id')) : null,
    name: String(formData.get('name') || '').trim(),
    email: String(formData.get('email') || '').trim(),
    phone: String(formData.get('phone') || '').trim(),
    quantity: Number(formData.get('quantity')),
    delivery_date: formData.get('delivery_date') || null,
    comment: String(formData.get('comment') || '').trim(),
  };

  // Повторная проверка на сервере: min={10} в браузере легко обойти
  if (!payload.name || !payload.email || !(payload.quantity >= 10)) {
    return { ok: false, message: 'Проверьте имя, email и объём (от 10 кг)' };
  }

  // Оптовые заявки в agromarket-api живут на /api/requests (с ЛР13 /api/orders — заказы из корзины)
  const res = await fetch(`${SERVER_API_URL}/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { ok: false, message: err.error || `Ошибка сервера (${res.status})` };
  }

  const order = await res.json();
  // Сбрасываем кэш страниц, где могут отображаться данные
  revalidatePath('/catalog');
  return { ok: true, message: `Заявка №${order.id} принята! Мы свяжемся с вами.` };
}
