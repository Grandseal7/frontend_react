// src/pages/FarmersPage.jsx — список фермеров (/farmers): регион, число товаров, рейтинг
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api';
import Rating from '../components/Rating';

export default function FarmersPage() {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch('/farmers')
      .then((data) => {
        if (!cancelled) setFarmers(data);
      })
      .catch(() => {
        if (!cancelled) setError('Не удалось загрузить список фермеров');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  let content;
  if (loading) {
    content = <p className="loading">Загрузка...</p>;
  } else if (error) {
    content = <p role="alert" className="msg-err">{error}</p>;
  } else if (farmers.length === 0) {
    content = <p className="muted">Фермеров пока нет.</p>;
  } else {
    content = (
      <ul className="farmer-list">
        {farmers.map((f) => (
          <li key={f.id} className="card" data-testid="farmer-card">
            <h2>
              <Link to={`/farmers/${f.id}`}>{f.name}</Link>
            </h2>
            {f.region && <p className="category">{f.region}</p>}
            <p>Товаров: {f.productsCount}</p>
            <Rating rating={f.rating} count={f.reviewsCount} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section className="farmers" aria-labelledby="farmers-title">
      <h1 id="farmers-title">Фермеры</h1>
      {content}
    </section>
  );
}
