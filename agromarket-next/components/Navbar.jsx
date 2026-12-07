'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Главная' },
  { href: '/catalog', label: 'Каталог' },
  { href: '/order', label: 'Оптовая заявка' },
  { href: '/login', label: 'Вход' },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <Link href="/" className="logo">🌾 АгроМаркет</Link>
      <nav>
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={active ? 'nav-link active' : 'nav-link'}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
