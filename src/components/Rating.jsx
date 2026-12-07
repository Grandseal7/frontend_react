// Средний рейтинг товара: ★ 4.5 (2 отзыва)
function plural(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'отзыв';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'отзыва';
  return 'отзывов';
}

export default function Rating({ rating, count }) {
  if (!count) return <p className="rating rating--empty">Нет отзывов</p>;
  return (
    <p className="rating" aria-label={`Рейтинг ${rating} из 5`}>
      <span aria-hidden="true">★</span> {Number(rating).toFixed(1)}{' '}
      <span className="rating__count">({count} {plural(count)})</span>
    </p>
  );
}
