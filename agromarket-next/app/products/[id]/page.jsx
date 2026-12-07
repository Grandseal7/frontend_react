import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SERVER_API_URL } from '@/lib/api';
import AddToCartButton from '@/components/AddToCartButton';

async function getProduct(id) {
  const res = await fetch(`${SERVER_API_URL}/products/${id}`, { cache: 'no-store' });
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error('Ошибка загрузки товара');
  return res.json();
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return { title: 'Товар не найден' };
  }

  return {
    title: `${product.name} — ${product.price} ₸/${product.unit}`,
    description: `Купить ${product.name} оптом и в розницу. Категория: ${product.category || 'фермерские продукты'}.`,
  };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound(); // прерывает рендер и показывает app/products/[id]/not-found.jsx
  }

  return (
    <article className="product-detail">
      <Link href="/catalog">← Назад в каталог</Link>
      <h1>{product.name}</h1>
      <p>Категория: {product.category || 'Без категории'}</p>
      <p className="price">{product.price} ₸ / {product.unit}</p>
      <div>
        <AddToCartButton product={product} />{' '}
        <Link href={`/order?productId=${product.id}`} className="btn">
          Заказать оптом
        </Link>
      </div>
    </article>
  );
}
