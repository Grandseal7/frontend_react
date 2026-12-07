'use client';

import { useEffect, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export default function LoginForm() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      setUser(JSON.parse(localStorage.getItem('user')));
    } catch {
      setUser(null);
    }
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || `Ошибка ${res.status}`);
      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
      setUser(result.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  if (user) {
    return (
      <p>
        Вы вошли как <b>{user.name}</b> ({user.role}){' '}
        <button type="button" onClick={handleLogout}>Выйти</button>
      </p>
    );
  }

  return (
    <form className="order-form" onSubmit={handleSubmit}>
      <label>E-mail <input name="email" type="email" required /></label>
      <label>Пароль <input name="password" type="password" required /></label>
      {error && <p className="msg-err" role="alert">{error}</p>}
      <button type="submit" disabled={loading}>{loading ? 'Входим…' : 'Войти'}</button>
    </form>
  );
}
