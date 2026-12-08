// src/pages/IncomingOrdersPage.jsx — «Заказы на мои товары» для фермера (GET /api/orders/incoming)
import { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { money, formatDate, STATUS_LABELS } from '../utils';

export default function IncomingOrdersPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch('/orders/incoming')
      .then((data) => {
        if (!cancelled) setRows(data);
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

  return (
    <section>
      <h1>Заказы на мои товары</h1>
      {loading && <p className="loading">Загрузка...</p>}
      {error && <p role="alert" className="msg-err">{error}</p>}
      {!loading && !error && rows.length === 0 && <p className="muted">Заказов на ваши товары пока нет.</p>}
      {rows.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Заказ</th><th>Дата</th><th>Покупатель</th><th>Товар</th><th>Кол-во</th><th>Сумма</th><th>Адрес</th><th>Статус</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={`${r.orderId}-${r.product}`}>
                  <td>№{r.orderId}</td>
                  <td>{formatDate(r.created_at)}</td>
                  <td>{r.buyerName}</td>
                  <td>{r.product}</td>
                  <td>{r.quantity}</td>
                  <td>{money(r.price * r.quantity)}</td>
                  <td>{r.address}</td>
                  <td>{STATUS_LABELS[r.status] ?? r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
