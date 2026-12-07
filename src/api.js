// src/api.js — единая точка общения с API.
// Адрес — из переменной окружения Vite: локально .env.development, на Vercel — Settings → Environment Variables.
// Принимаются оба варианта: https://host и https://host/api
const RAW_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const API_BASE = String(RAW_URL).replace(/\/+$/, '').replace(/\/api$/, '');
export const API_URL = `${API_BASE}/api`;

export function getToken() {
  return localStorage.getItem('token');
}

// Ошибка API с полями status и details (ошибки валидации по полям)
export class ApiError extends Error {
  constructor(message, status, details = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// Обёртка над fetch: добавляет токен, разбирает JSON и превращает ошибки API в исключения
export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = res.status === 204 ? null : await res.json().catch(() => null);

  // Токен был, но сервер его не принял (истёк / подделан) — выходим из аккаунта
  if (res.status === 401 && token) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('auth:logout'));
  }

  if (!res.ok) {
    throw new ApiError(data?.error || `Ошибка ${res.status}`, res.status, data?.details ?? []);
  }
  return data;
}

// Текст ошибки для пользователя: ошибки по полям, если есть, иначе общее сообщение
export function errorMessages(err) {
  if (err?.details?.length) {
    return err.details.map((d) => d.message ?? `${d.name}: в наличии ${d.available} шт.`);
  }
  return [err?.message || 'Что-то пошло не так'];
}
