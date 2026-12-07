// src/pages/OrdersPage.jsx — «Мои заказы» (GET /api/orders/my)
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiFetch, errorMessages } from '../api';
import { money, formatDate, STATUS_LABELS } from '../utils';

export default function OrdersPage() {
  const [searchParams] = useSearchParams();
  const created = searchParams.get('created');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let cancelled = false;
    apiFetch('/orders/my')
      .then((data) => {
        if (!cancelled) setOrders(data);
      })
      .catch(() => {
        if (!cancelled) setError('Не удалось загрузить заказы');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCancel(id) {
    setActionError('');
    try {
      const result = await apiFetch(`/orders/${id}/cancel`, { method: 'POST' });
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: result.status } : o)));
    } catch (err) {
      setActionError(errorMessages(err).join(' '));
    }
  }

  return (
    <section className="orders-page">
      <h1>Мои заказы</h1>
      {created && <p role="status" className="msg-ok">Заказ №{created} оформлен</p>}
      {actionError && <p role="alert" className="msg-err">{actionError}</p>}

      {loading && <p className="loading">Загрузка...</p>}
      {error && <p role="alert" className="msg-err">{error}</p>}
      {!loading && !error && orders.length === 0 && (
        <p>Заказов пока нет. <Link to="/">Перейти в каталог</Link></p>
      )}

      {orders.map((o) => (
        <article key={o.id} className="order-card" aria-label={`Заказ №${o.id}`}>
          <header className="order-card__head">
            <h2>Заказ №{o.id}</h2>
            <span className={`status status--${o.status}`}>{STATUS_LABELS[o.status] ?? o.status}</span>
          </header>
          <p className="muted">{formatDate(o.created_at)} · {o.address}</p>
          <ul>
            {o.items.map((i) => (
              <li key={i.productId}>{i.name} × {i.quantity} — {money(i.price * i.quantity)}</li>
            ))}
          </ul>
          <p>Итого: <strong>{money(o.total)}</strong></p>
          {o.status === 'new' && (
            <button type="button" onClick={() => handleCancel(o.id)}>Отменить заказ №{o.id}</button>
          )}
        </article>
      ))}
    </section>
  );
}
