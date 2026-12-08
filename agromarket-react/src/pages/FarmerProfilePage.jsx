// src/pages/FarmerProfilePage.jsx — публичная страница фермера (/farmers/:id):
// профиль, товары с фильтром по категории (?category=), отзывы; свой профиль фермер может изменить.
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import Rating from '../components/Rating';
import FarmerReviews from '../components/FarmerReviews';
import FarmerProfileForm from '../components/FarmerProfileForm';

export default function FarmerProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') ?? '';

  const [farmer, setFarmer] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ok | notfound | error
  const [products, setProducts] = useState([]);
  const [productsError, setProductsError] = useState(null);

  const loadFarmer = useCallback(() => {
    return apiFetch(`/farmers/${id}`)
      .then((data) => {
        setFarmer(data);
        setStatus('ok');
      })
      .catch((err) => setStatus(err.status === 404 || err.status === 400 ? 'notfound' : 'error'));
  }, [id]);

  useEffect(() => {
    setStatus('loading');
    loadFarmer();
  }, [loadFarmer]);

  useEffect(() => {
    let cancelled = false;
    const query = category ? `?category=${encodeURIComponent(category)}` : '';
    setProductsError(null);
    apiFetch(`/farmers/${id}/products${query}`)
      .then((data) => {
        if (!cancelled) setProducts(data);
      })
      .catch(() => {
        if (!cancelled) setProductsError('Не удалось загрузить товары фермера');
      });
    return () => {
      cancelled = true;
    };
  }, [id, category]);

  function chooseCategory(name) {
    setSearchParams(name ? { category: name } : {});
  }

  if (status === 'loading') return <p className="loading">Загрузка...</p>;
  if (status === 'notfound') {
    return (
      <section>
        <h1>Фермер не найден</h1>
        <p><Link to="/farmers">Ко всем фермерам</Link></p>
      </section>
    );
  }
  if (status === 'error') return <p role="alert" className="msg-err">Не удалось загрузить страницу фермера</p>;

  const isMe = user?.role === 'farmer' && user.id === farmer.id;

  return (
    <article className="farmer-profile">
      <p><Link to="/farmers">← Все фермеры</Link></p>
      <h1>{farmer.name}</h1>
      {farmer.region && <p className="category">{farmer.region}</p>}
      <Rating rating={farmer.rating} count={farmer.reviewsCount} />
      {farmer.bio && <p>{farmer.bio}</p>}

      {isMe && (
        <FarmerProfileForm
          farmer={farmer}
          onSaved={(updated) => setFarmer((prev) => ({ ...prev, ...updated }))}
        />
      )}

      <section aria-labelledby="farmer-products-title">
        <h2 id="farmer-products-title">Товары фермера</h2>
        {farmer.categories.length > 0 && (
          <div className="category-filter" role="group" aria-label="Категории">
            <button type="button" aria-pressed={!category} onClick={() => chooseCategory('')}>
              Все ({farmer.productsCount})
            </button>
            {farmer.categories.map((c) => (
              <button key={c.name} type="button" aria-pressed={category === c.name}
                onClick={() => chooseCategory(c.name)}>
                {c.name} ({c.count})
              </button>
            ))}
          </div>
        )}
        {productsError && <p role="alert" className="msg-err">{productsError}</p>}
        {!productsError && products.length === 0 && <p className="muted">Товаров нет.</p>}
        {products.length > 0 && (
          <div className="product-grid">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      <FarmerReviews farmerId={farmer.id} onChange={loadFarmer} />
    </article>
  );
}
