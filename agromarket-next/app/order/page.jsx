import { fetchApi } from '@/lib/api';
import OrderForm from '@/components/OrderForm';

export const metadata = { title: 'Оптовая заявка' };

export default async function OrderPage({ searchParams }) {
  const { productId = '' } = await searchParams;
  const products = await fetchApi('/products', { next: { revalidate: 60 } });

  return (
    <section>
      <h1>Оптовая заявка</h1>
      <p>Минимальный объём партии — 10 кг.</p>
      <OrderForm products={products} defaultProductId={productId} />
    </section>
  );
}
