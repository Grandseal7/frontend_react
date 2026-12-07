// Используется в Server Components и Server Actions
export const SERVER_API_URL = process.env.API_URL || 'http://localhost:3000/api';

export async function fetchApi(path, options = {}) {
  const res = await fetch(`${SERVER_API_URL}${path}`, options);
  if (!res.ok) {
    throw new Error(`API ${path}: ${res.status}`);
  }
  return res.json();
}
