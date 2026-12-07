// src/components/AddProductForm.jsx — новый товар (фермер / администратор)
import { useState } from 'react';
import { apiFetch, errorMessages } from '../api';

export default function AddProductForm({ onAdded }) {
  const [errors, setErrors] = useState([]);
  const [success, setSuccess] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors([]);
    setSuccess('');
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setSending(true);
    try {
      const product = await apiFetch('/products', {
        method: 'POST',
        // цена и остаток — числами; владелец товара сервер берёт из токена
        body: JSON.stringify({ ...data, price: Number(data.price), stock: Number(data.stock || 0) }),
      });
      setSuccess(`Товар «${product.name}» добавлен`);
      onAdded?.(product); // сообщаем родителю о новом товаре
      form.reset();
    } catch (err) {
      setErrors(errorMessages(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit} aria-label="Новый товар">
      <h2>Новый товар</h2>

      <label htmlFor="p-name">Название</label>
      <input id="p-name" name="name" required maxLength={200} />

      <label htmlFor="p-category">Категория</label>
      <input id="p-category" name="category" maxLength={100} />

      <label htmlFor="p-price">Цена, ₸</label>
      <input id="p-price" name="price" type="number" min="1" step="1" required />

      <label htmlFor="p-unit">Единица (кг, л)</label>
      <input id="p-unit" name="unit" defaultValue="кг" maxLength={20} />

      <label htmlFor="p-stock">Остаток</label>
      <input id="p-stock" name="stock" type="number" min="0" step="1" defaultValue="10" />

      <label htmlFor="p-image">Ссылка на фото</label>
      <input id="p-image" name="image" type="url" placeholder="https://..." />

      {errors.length > 0 && (
        <div role="alert" className="msg-err">
          {errors.map((m) => <p key={m}>{m}</p>)}
        </div>
      )}
      {success && <p role="status" className="msg-ok">{success}</p>}

      <button type="submit" disabled={sending}>{sending ? 'Сохраняем…' : 'Добавить'}</button>
    </form>
  );
}
