'use client';

export default function ErrorPage({ error, reset }) {
  return (
    <div className="error-box">
      <h2>Не удалось загрузить страницу</h2>
      <p>{error.message}</p>
      <button onClick={() => reset()}>Попробовать снова</button>
    </div>
  );
}
