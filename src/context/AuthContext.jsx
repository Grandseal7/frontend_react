// src/context/AuthContext.jsx — кто вошёл: пользователь и токен (хранятся в localStorage)
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api';

const AuthContext = createContext(null);

function readUser() {
  try {
    return JSON.parse(localStorage.getItem('user')) ?? null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);
  const [token, setToken] = useState(() => localStorage.getItem('token'));

  const login = useCallback((nextUser, nextToken) => {
    localStorage.setItem('token', nextToken);
    localStorage.setItem('user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  // При открытии страницы проверяем сохранённый токен: он мог истечь
  useEffect(() => {
    if (!localStorage.getItem('token')) return undefined;
    let cancelled = false;
    apiFetch('/auth/me')
      .then((me) => {
        if (cancelled) return;
        localStorage.setItem('user', JSON.stringify(me));
        setUser(me);
      })
      .catch(() => {}); // при 401 apiFetch сам выполнит выход
    return () => {
      cancelled = true;
    };
  }, []);

  // apiFetch получил 401 — синхронизируем состояние
  useEffect(() => {
    const onLogout = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, []);

  const value = useMemo(() => ({ user, token, login, logout }), [user, token, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth() вызван вне <AuthProvider>');
  return ctx;
}
