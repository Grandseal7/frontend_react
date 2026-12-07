import Link from 'next/link';
import { fetchApi } from '@/lib/api';

// Обратите внимание: компонент async, нет useState, нет useEffect!
export default async function HomePage() {
  const products = await fetchApi('/products', { next: { revalidate: 20 } });
  const featured = products.slice(0, 3);

  return (
    <section>
      <h1>Свежие фермерские продукты</h1>
      <p>Прямые поставки от фермеров. Всего в каталоге: {products.length} позиций.</p>

      <h2>Популярные товары</h2>
      <div className="products-grid">
        {featured.map((p) => (
          <article key={p.id} className="product-card">
            <h3>{p.name}</h3>
            <p className="category">{p.category}</p>
            <p className="price">{p.price} ₸ / {p.unit}</p>
            <Link href={`/products/${p.id}`}>Подробнее →</Link>
          </article>
        ))}
      </div>

      <p><Link href="/catalog">Открыть весь каталог →</Link></p>
    </section>
  );
}
