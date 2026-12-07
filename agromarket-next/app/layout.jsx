import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata = {
  title: {
    default: 'АгроМаркет — фермерские продукты',
    template: '%s | АгроМаркет', // дочерняя страница задаёт только %s
  },
  description: 'Свежие фермерские продукты напрямую от производителей Казахстана',
  authors: [{ name: 'Salimzhan Galymbek' }],
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <Navbar />
        <main className="container">{children}</main>
        <footer className="site-footer">
          <p>© 2026 АгроМаркет · Next.js App Router</p>
          <p>Выполнил: Salimzhan Galymbek. Почта: galym.salimzhan@gmail.com</p>
        </footer>
      </body>
    </html>
  );
}
