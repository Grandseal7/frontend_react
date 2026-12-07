import Link from 'next/link';

export default function ProductNotFound() {
  return (
    <div>
      <h1>Товар не найден</h1>
      <p>Возможно, позиция снята с продажи или ссылка устарела.</p>
      <Link href="/catalog">Вернуться в каталог</Link>
    </div>
  );
}
