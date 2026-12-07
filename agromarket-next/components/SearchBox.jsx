'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

export default function SearchBox() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(searchParams.get('search') || '');

  function handleSubmit(e) {
    e.preventDefault();
    const q = value.trim();
    router.push(q ? `/catalog?search=${encodeURIComponent(q)}` : '/catalog');
  }

  return (
    <form onSubmit={handleSubmit} className="search-form" role="search">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Поиск по названию…"
        aria-label="Поиск по названию"
      />
      <button type="submit">Найти</button>
    </form>
  );
}
