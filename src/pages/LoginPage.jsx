// src/pages/LoginPage.jsx — вход
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { apiFetch, errorMessages } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const result = await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(data) });
      login(result.user, result.token);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(err instanceof TypeError ? 'Нет связи с сервером. Попробуйте ещё раз' : errorMessages(err).join(' '));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-page">
      <h1>Вход</h1>
      <form className="login-form" onSubmit={handleSubmit}>
        <label htmlFor="login-email">E-mail</label>
        <input id="login-email" name="email" type="email" autoComplete="email" required />

        <label htmlFor="login-password">Пароль</label>
        <input id="login-password" name="password" type="password" autoComplete="current-password" required />

        {error && <p role="alert" className="msg-err">{error}</p>}

        <button type="submit" disabled={loading}>Войти</button>
      </form>
      <p>Нет аккаунта? <Link to="/register">Зарегистрироваться</Link></p>
    </section>
  );
}
