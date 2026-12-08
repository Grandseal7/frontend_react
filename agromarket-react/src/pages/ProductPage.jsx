// src/pages/ProductPage.jsx — страница товара + отзывы
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AddToCartButton from '../components/AddToCartButton';
import ProductReviews from '../components/ProductReviews';
import Rating from '../components/Rating';
import { apiFetch } from '../api';
import { money } from '../utils';

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ok | notfound | error

  const load = useCallback(async () => {
    try {
      const data = await apiFetch(`/products/${id}`);
      setProduct(data);
      setStatus('ok');
    } catch (err) {
      setStatus(err.status === 404 || err.status === 400 ? 'notfound' : 'error');
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (product) document.title = `${product.name} | АгроМаркет`;
  }, [product]);

  if (status === 'loading') return <p className="loading">Загрузка...</p>;
  if (status === 'notfound') {
    return (
      <section>
        <h1>Товар не найден</h1>
        <p>Возможно, позиция снята с продажи или ссылка устарела.</p>
        <Link to="/">Вернуться в каталог</Link>
      </section>
    );
  }
  if (status === 'error') {
    return <p role="alert" className="msg-err">Не удалось загрузить товар. Попробуйте обновить страницу.</p>;
  }

  return (
    <article className="product-detail">
      <Link to="/">← Назад в каталог</Link>
      <div className="product-detail__body">
        {product.image && <img src={product.image} alt={product.name} width="300" height="200" />}
        <div className="product-detail__info">
          <h1>{product.name}</h1>
          <p>Категория: {product.category || 'Без категории'}</p>
          {product.farmer && (
            <p>Фермер: {product.farmer_id
              ? <Link to={`/farmers/${product.farmer_id}`}>{product.farmer}</Link>
              : product.farmer}</p>
          )}
          <p className="price">{money(product.price)} / {product.unit}</p>
          <p>{product.stock > 0 ? `В наличии: ${product.stock} ${product.unit}` : 'Нет в наличии'}</p>
          <Rating rating={product.rating} count={product.reviews_count} />
          {product.description && <p>{product.description}</p>}
          <AddToCartButton product={product} />
        </div>
      </div>
      <ProductReviews productId={product.id} onChange={load} />
    </article>
  );
}
