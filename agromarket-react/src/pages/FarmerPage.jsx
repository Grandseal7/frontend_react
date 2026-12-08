// src/pages/FarmerPage.jsx — кабинет фермера: новый товар, мои товары, остатки, удаление
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AddProductForm from '../components/AddProductForm';
import { apiFetch, errorMessages } from '../api';
import { money } from '../utils';

export default function FarmerPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    apiFetch('/products/mine')
      .then((data) => {
        if (!cancelled) setProducts(data);
      })
      .catch(() => {
        if (!cancelled) setError('Не удалось загрузить ваши товары');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleStock(id, value) {
    setError('');
    try {
      const updated = await apiFetch(`/products/${id}/stock`, {
        method: 'PATCH',
        body: JSON.stringify({ stock: Number(value) }),
      });
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, stock: updated.stock } : p)));
    } catch (err) {
      setError(errorMessages(err).join(' '));
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await apiFetch(`/products/${id}`, { method: 'DELETE' });
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(errorMessages(err).join(' '));
    }
  }

  return (
    <section className="farmer-page">
      <h1>Мои товары</h1>
      <AddProductForm onAdded={(p) => setProducts((prev) => [...prev, p])} />

      {error && <p role="alert" className="msg-err">{error}</p>}
      {loading && <p className="loading">Загрузка...</p>}
      {!loading && products.length === 0 && <p className="muted">У вас пока нет товаров.</p>}
      {products.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Товар</th><th>Цена</th><th>Остаток</th><th></th></tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td><Link to={`/products/${p.id}`}>{p.name}</Link></td>
                  <td>{money(p.price)}</td>
                  <td>
                    <input type="number" min="0" aria-label={`Остаток: ${p.name}`} defaultValue={p.stock}
                      onBlur={(e) => {
                        if (Number(e.target.value) !== p.stock) handleStock(p.id, e.target.value);
                      }} />
                  </td>
                  <td>
                    <button type="button" className="link-button" onClick={() => handleDelete(p.id)}>
                      Удалить {p.name}
                    </button>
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
