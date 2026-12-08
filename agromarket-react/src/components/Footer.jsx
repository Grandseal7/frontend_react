// src/components/Footer.jsx — подвал: контакты и копирайт
function Footer() {
  return (
    <footer className="site-footer">
      <address>
        <p>г. Астана, ул. Женис, 62</p>
        <p>Телефон: <a href="tel:+77170000000">+7 (717) 000-00-00</a></p>
        <p>Почта: <a href="mailto:info@agromarket.kz">info@agromarket.kz</a></p>
      </address>
      <div className="footer-meta">
        <p>© 2026 АгроМаркет</p>
        <p className="author">
          Выполнил: Salimzhan Galymbek. Почта:{' '}
          <a href="mailto:galym.salimzhan@gmail.com">galym.salimzhan@gmail.com</a>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
