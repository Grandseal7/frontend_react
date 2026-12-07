// src/pages/AdminPage.jsx — панель администратора: оптовые заявки и роли пользователей
import { useEffect, useState } from 'react';
import { apiFetch, errorMessages } from '../api';
import { formatDate, STATUS_LABELS } from '../utils';

const REQUEST_STATUSES = ['new', 'processing', 'done', 'cancelled'];

export default function AdminPage() {
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([apiFetch('/requests'), apiFetch('/users')])
      .then(([r, u]) => {
        if (cancelled) return;
        setRequests(r);
        setUsers(u);
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessages(err).join(' '));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function changeStatus(id, status) {
    try {
      const updated = await apiFetch(`/requests/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: updated.status } : r)));
    } catch (err) {
      setError(errorMessages(err).join(' '));
    }
  }

  async function changeRole(id, role) {
    try {
      const updated = await apiFetch(`/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) });
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role: updated.role } : u)));
    } catch (err) {
      setError(errorMessages(err).join(' '));
    }
  }

  return (
    <section>
      <h1>Панель администратора</h1>
      {loading && <p className="loading">Загрузка...</p>}
      {error && <p role="alert" className="msg-err">{error}</p>}

      <h2>Оптовые заявки</h2>
      {!loading && requests.length === 0 && <p className="muted">Заявок пока нет.</p>}
      {requests.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>№</th><th>Дата</th><th>Клиент</th><th>Контакты</th><th>Товар</th><th>Объём</th><th>Статус</th></tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{formatDate(r.created_at)}</td>
                  <td>{r.name}</td>
                  <td>{r.email}{r.phone ? `, ${r.phone}` : ''}</td>
                  <td>{r.product_name ?? '—'}</td>
                  <td>{r.quantity} кг</td>
                  <td>
                    <select aria-label={`Статус заявки ${r.id}`} value={r.status}
                      onChange={(e) => changeStatus(r.id, e.target.value)}>
                      {REQUEST_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>Пользователи</h2>
      {users.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>№</th><th>Имя</th><th>E-mail</th><th>Роль</th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <select aria-label={`Роль: ${u.email}`} value={u.role}
                      onChange={(e) => changeRole(u.id, e.target.value)}>
                      <option value="buyer">покупатель</option>
                      <option value="farmer">фермер</option>
                      <option value="admin">администратор</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
