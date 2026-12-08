// src/components/FarmerReviews.jsx — отзывы о фермере (итоговый проект, ЛР14).
// Отправляем только rating и text: кто автор — сервер берёт из токена, о ком — из адреса.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, errorMessages } from '../api';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils';
import Stars from './Stars';

export default function FarmerReviews({ farmerId, onChange }) {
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
    apiFetch(`/farmers/${farmerId}/reviews`)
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
  }, [farmerId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    setFormErrors([]);
    setSent(false);
    try {
      const review = await apiFetch(`/farmers/${farmerId}/reviews`, {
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
      await apiFetch(`/farmers/${farmerId}/reviews/${id}`, { method: 'DELETE' });
      setReviews((prev) => prev.filter((r) => r.id !== id));
      onChange?.();
    } catch (err) {
      setFormErrors(errorMessages(err));
    }
  }

  const alreadyReviewed = user && reviews.some((r) => r.buyerId === user.id);
  const canWrite = user?.role === 'buyer' && !alreadyReviewed;

  return (
    <section className="reviews" aria-labelledby="farmer-reviews-title">
      <h2 id="farmer-reviews-title">Отзывы о фермере</h2>

      {loading && <p>Загрузка отзывов...</p>}
      {loadError && <p role="alert" className="msg-err">{loadError}</p>}
      {!loading && !loadError && reviews.length === 0 && (
        <p className="muted">Отзывов о фермере пока нет.</p>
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
        <p><Link to="/login">Войдите</Link>, чтобы оставить отзыв о фермере.</p>
      )}

      {canWrite && (
        <form className="review-form" onSubmit={handleSubmit} aria-label="Отзыв о фермере">
          <label htmlFor="farmer-review-rating">Оценка</label>
          <select id="farmer-review-rating" value={rating} onChange={(e) => setRating(e.target.value)}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>

          <label htmlFor="farmer-review-text">Отзыв</label>
          <textarea id="farmer-review-text" rows="3" maxLength={1000} value={text}
            onChange={(e) => setText(e.target.value)} placeholder="Как прошла покупка у этого фермера?" />

          <p className="muted">Оставить отзыв может только тот, кто заказывал товары этого фермера.</p>
          {formErrors.length > 0 && (
            <div role="alert" className="msg-err">
              {formErrors.map((m) => <p key={m}>{m}</p>)}
            </div>
          )}
          <button type="submit" disabled={sending}>{sending ? 'Отправляем…' : 'Оставить отзыв'}</button>
        </form>
      )}
      {!canWrite && formErrors.length > 0 && (
        <div role="alert" className="msg-err">
          {formErrors.map((m) => <p key={m}>{m}</p>)}
        </div>
      )}
      {sent && <p role="status" className="msg-ok">Спасибо! Отзыв опубликован.</p>}
    </section>
  );
}
