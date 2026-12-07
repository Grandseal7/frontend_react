// src/pages/RegisterPage.jsx — регистрация покупателя
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch, errorMessages } from '../api';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors([]);
    setLoading(true);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const result = await apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(data) });
      login(result.user, result.token); // после регистрации пользователь сразу вошёл
      navigate('/', { replace: true });
    } catch (err) {
      setErrors(err instanceof TypeError ? ['Нет связи с сервером. Попробуйте ещё раз'] : errorMessages(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-page">
      <h1>Регистрация</h1>
      <form className="login-form" onSubmit={handleSubmit}>
        <label htmlFor="reg-name">Имя</label>
        <input id="reg-name" name="name" autoComplete="name" required minLength={2} maxLength={100} />

        <label htmlFor="reg-email">E-mail</label>
        <input id="reg-email" name="email" type="email" autoComplete="email" required />

        <label htmlFor="reg-password">Пароль</label>
        <input id="reg-password" name="password" type="password" autoComplete="new-password"
          required minLength={8} aria-describedby="reg-password-hint" />
        <small id="reg-password-hint" className="muted">Не короче 8 символов</small>

        {errors.length > 0 && (
          <div role="alert" className="msg-err">
            {errors.map((m) => <p key={m}>{m}</p>)}
          </div>
        )}

        <button type="submit" disabled={loading}>Зарегистрироваться</button>
      </form>
      <p>Уже есть аккаунт? <Link to="/login">Войти</Link></p>
    </section>
  );
}
