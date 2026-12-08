// Оценка звёздами: ★★★★☆ (используется в отзывах о товаре и о фермере)
export default function Stars({ value }) {
  return (
    <span className="stars" aria-label={`Оценка ${value} из 5`}>
      {'★'.repeat(value)}
      <span className="stars__empty">{'★'.repeat(5 - value)}</span>
    </span>
  );
}
