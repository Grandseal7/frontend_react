'use client';

import { useActionState } from 'react';
import { submitOrder } from '@/app/order/actions';

export default function OrderForm({ products, defaultProductId = '' }) {
  const [state, formAction, isPending] = useActionState(submitOrder, null);

  return (
    <form action={formAction} className="order-form">
      <label>
        Товар (необязательно)
        <select name="product_id" defaultValue={defaultProductId}>
          <option value="">— Любой / сборный заказ —</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.price} ₸/{p.unit})
            </option>
          ))}
        </select>
      </label>

      <label>Имя / организация * <input name="name" required /></label>
      <label>Email * <input name="email" type="email" required /></label>
      <label>Телефон <input name="phone" type="tel" /></label>
      <label>Объём, кг (от 10) * <input name="quantity" type="number" min={10} defaultValue={10} required /></label>
      <label>Дата доставки <input name="delivery_date" type="date" /></label>
      <label>Комментарий <textarea name="comment" rows={3} /></label>

      <button type="submit" disabled={isPending}>
        {isPending ? 'Отправляем…' : 'Отправить заявку'}
      </button>

      {state && (
        <p className={state.ok ? 'msg-ok' : 'msg-err'} role={state.ok ? 'status' : 'alert'}>{state.message}</p>
      )}
    </form>
  );
}
