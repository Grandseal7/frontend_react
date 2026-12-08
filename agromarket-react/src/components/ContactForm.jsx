// src/components/ContactForm.jsx — оптовая заявка (HTML5-валидация + отправка в API)
import { useState } from 'react';
import { apiFetch, errorMessages } from '../api';
import { money } from '../utils';

function ContactForm({ products = [] }) {
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null); // { ok, messages }

  async function handleSubmit(e) {
    e.preventDefault(); // не перезагружать страницу
    const form = e.currentTarget;
    // Собираем все поля формы в объект { name: ..., email: ... } — по атрибуту name
    const data = Object.fromEntries(new FormData(form));
    setSending(true);
    setResult(null);
    try {
      const created = await apiFetch('/requests', {
        method: 'POST',
        body: JSON.stringify({ ...data, quantity: Number(data.quantity) }),
      });
      setResult({ ok: true, messages: [`Заявка №${created.id} принята! Мы свяжемся с вами.`] });
      form.reset();
    } catch (err) {
      setResult({
        ok: false,
        messages: err instanceof TypeError
          ? ['Сервер недоступен. Попробуйте позже.']
          : errorMessages(err),
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="contact" className="contact">
      <h2>Оптовая заявка</h2>
      <p className="muted">Минимальный объём партии — 10 кг.</p>

      <form className="contact-form" onSubmit={handleSubmit} aria-label="Оптовая заявка">
        <label htmlFor="req-product">Товар (необязательно)</label>
        <select id="req-product" name="product_id" defaultValue="">
          <option value="">— Любой / сборный заказ —</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>{`${p.name} (${money(p.price)})`}</option>
          ))}
        </select>

        <label htmlFor="req-name">Имя / организация</label>
        <input id="req-name" name="name" type="text" required maxLength={200} autoComplete="organization" />

        <label htmlFor="req-email">Email</label>
        <input id="req-email" name="email" type="email" required placeholder="farmer@mail.kz" autoComplete="email" />

        <label htmlFor="req-phone">Телефон</label>
        <input id="req-phone" name="phone" type="tel" placeholder="+7 7XX XXX XX XX" autoComplete="tel" />

        <label htmlFor="req-quantity">Объём заказа, кг</label>
        <input id="req-quantity" name="quantity" type="number" min="10" defaultValue="10" required />

        <label htmlFor="req-date">Желаемая дата доставки</label>
        <input id="req-date" name="date" type="date" />

        <label htmlFor="req-comment">Комментарий</label>
        <textarea id="req-comment" name="comment" rows="4" maxLength={1000} />

        <button type="submit" disabled={sending}>{sending ? 'Отправка...' : 'Отправить заявку'}</button>
      </form>

      {result && (
        <div role={result.ok ? 'status' : 'alert'} className={result.ok ? 'msg-ok' : 'msg-err'}>
          {result.messages.map((m) => <p key={m}>{m}</p>)}
        </div>
      )}
    </section>
  );
}

export default ContactForm;
