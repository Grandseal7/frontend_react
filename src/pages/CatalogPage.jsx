// src/pages/CatalogPage.jsx — главная: каталог с поиском, доставка, оптовая заявка
import { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import ContactForm from '../components/ContactForm';
import { apiFetch } from '../api';

export default function CatalogPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function loadProducts() {
      try {
        const data = await apiFetch('/products');
        if (!cancelled) setProducts(data);
      } catch {
        if (!cancelled) setError('Не удалось загрузить товары. Попробуйте обновить страницу.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadProducts();
    return () => {
      cancelled = true;
    };
  }, []); // [] — выполнить один раз при первом появлении компонента

  // Управляемый поиск: фильтруем уже загруженный список, без повторных запросов
  const query = searchTerm.trim().toLowerCase();
  const filteredProducts = products.filter((p) => p.name.toLowerCase().includes(query));

  let content;
  if (loading) {
    content = <p className="loading">Загрузка...</p>;
  } else if (error) {
    content = <p role="alert" className="msg-err">{error}</p>;
  } else if (products.length === 0) {
    content = <p className="muted">Товаров пока нет.</p>;
  } else if (filteredProducts.length === 0) {
    content = <p className="muted">По запросу «{searchTerm}» ничего не найдено.</p>;
  } else {
    content = (
      <div className="product-grid">
        {filteredProducts.map((product, index) => (
          <ProductCard key={product.id} product={product} featured={index === 0 && !query} />
        ))}
      </div>
    );
  }

  return (
    <div className="page">
      <section id="catalog" className="catalog" aria-labelledby="catalog-title">
        <div className="catalog-toolbar">
          <h1 id="catalog-title">Каталог</h1>
          <input
            type="search"
            aria-label="Поиск товара"
            placeholder="Поиск товара..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {content}
      </section>

      <aside id="delivery" className="sidebar">
        <h2>Доставка</h2>
        <ul>
          <li>Астана — на следующий день</li>
          <li>Акмолинская область — 2–3 дня</li>
          <li>Бесплатно от 20 000 ₸</li>
        </ul>
      </aside>

      <ContactForm products={products} />
    </div>
  );
}
