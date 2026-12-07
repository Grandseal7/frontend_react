import { Suspense } from 'react';
import Link from 'next/link';
import { fetchApi } from '@/lib/api';
import SearchBox from '@/components/SearchBox';
import AddToCartButton from '@/components/AddToCartButton';

export const metadata = {
  title: 'Каталог продуктов',
};

export default async function CatalogPage({ searchParams }) {
  const { search = '' } = await searchParams;
  const query = search ? `?search=${encodeURIComponent(search)}` : '';
  const products = await fetchApi(`/products${query}`, { cache: 'no-store' });

  return (
    <section>
      <h1>Каталог</h1>
      <Suspense fallback={null}>
        <SearchBox />
      </Suspense>

      {products.length === 0 ? (
        <p>По запросу «{search}» ничего не найдено.</p>
      ) : (
        <div className="products-grid">
          {products.map((p) => (
            <article key={p.id} className="product-card">
              <h3><Link href={`/products/${p.id}`}>{p.name}</Link></h3>
              <p>{p.category}</p>
              <p className="price">{p.price} ₸ / {p.unit}</p>
              <AddToCartButton product={p} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
