// src/components/ProductReviews.jsx — отзывы о товаре (итоговый проект, ЛР14)
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, errorMessages } from '../api';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils';

function Stars({ value }) {
  return (
    <span className="stars" aria-label={`Оценка ${value} из 5`}>
      {'★'.repeat(value)}
      <span className="stars__empty">{'★'.repeat(5 - value)}</span>
    </span>
  );
}

export default function ProductReviews({ productId, onChange }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [rating, setRating] = useState('5');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [formErrors, setFormErrors] = useState([]);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    apiFetch(`/products/${productId}/reviews`)
      .then((data) => {
        if (!cancelled) setReviews(data);
      })
      .catch(() => {
        if (!cancelled) setLoadError('Не удалось загрузить отзывы');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [productId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    setFormErrors([]);
    setSent(false);
    try {
      const review = await apiFetch(`/products/${productId}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating: Number(rating), text }),
      });
      setReviews((prev) => [review, ...prev]);
      setText('');
      setSent(true);
      onChange?.();
    } catch (err) {
      setFormErrors(errorMessages(err));
    } finally {
      setSending(false);
    }
  }

  async function handleDelete(id) {
    try {
      await apiFetch(`/reviews/${id}`, { method: 'DELETE' });
      setReviews((prev) => prev.filter((r) => r.id !== id));
      onChange?.();
    } catch (err) {
      setFormErrors(errorMessages(err));
    }
  }

  const alreadyReviewed = user && reviews.some((r) => r.buyerId === user.id);

  return (
    <section className="reviews" aria-labelledby="reviews-title">
      <h2 id="reviews-title">Отзывы покупателей</h2>

      {loading && <p>Загрузка отзывов...</p>}
      {loadError && <p role="alert" className="msg-err">{loadError}</p>}
      {!loading && !loadError && reviews.length === 0 && (
        <p className="muted">Отзывов пока нет — станьте первым.</p>
      )}

      {reviews.length > 0 && (
        <ul className="review-list">
          {reviews.map((r) => (
            <li key={r.id} className="review">
              <div className="review__head">
                <strong>{r.author}</strong> <Stars value={r.rating} />{' '}
                <time dateTime={r.created_at}>{formatDate(r.created_at)}</time>
              </div>
              {r.text && <p>{r.text}</p>}
              {user && (user.id === r.buyerId || user.role === 'admin') && (
                <button type="button" className="link-button" onClick={() => handleDelete(r.id)}>
                  Удалить отзыв
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {!user && (
        <p><Link to="/login">Войдите</Link>, чтобы оставить отзыв.</p>
      )}

      {user && !alreadyReviewed && (
        <form className="review-form" onSubmit={handleSubmit} aria-label="Новый отзыв">
          <label htmlFor="review-rating">Оценка</label>
          <select id="review-rating" value={rating} onChange={(e) => setRating(e.target.value)}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>

          <label htmlFor="review-text">Отзыв</label>
          <textarea id="review-text" rows="3" maxLength={1000} value={text}
            onChange={(e) => setText(e.target.value)} placeholder="Что понравилось, что нет?" />

          <p className="muted">Оставить отзыв может только тот, кто купил товар.</p>
          {formErrors.length > 0 && (
            <div role="alert" className="msg-err">
              {formErrors.map((m) => <p key={m}>{m}</p>)}
            </div>
          )}
          <button type="submit" disabled={sending}>{sending ? 'Отправляем…' : 'Оставить отзыв'}</button>
        </form>
      )}
      {sent && <p role="status" className="msg-ok">Спасибо! Отзыв опубликован.</p>}
    </section>
  );
}
