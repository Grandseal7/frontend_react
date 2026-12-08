// src/components/Header.jsx — шапка: логотип, меню, корзина, вход
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const ROLE_LABELS = { buyer: 'покупатель', farmer: 'фермер', admin: 'администратор' };

function Header() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const isSeller = user?.role === 'farmer' || user?.role === 'admin';

  return (
    <header className="site-header">
      <Link to="/" className="logo">🌾 АгроМаркет</Link>

      <nav aria-label="Основное меню">
        <ul className="nav-links">
          <li><NavLink to="/" end>Каталог</NavLink></li>
          <li><NavLink to="/farmers">Фермеры</NavLink></li>
          <li><a href="/#delivery">Доставка</a></li>
          <li><a href="/#contact">Оптовая заявка</a></li>
          {user && <li><NavLink to="/orders">Мои заказы</NavLink></li>}
          {isSeller && <li><NavLink to="/farmer">Мои товары</NavLink></li>}
          {isSeller && <li><NavLink to="/farmer/orders">Заказы на мои товары</NavLink></li>}
          {user?.role === 'admin' && <li><NavLink to="/admin">Админ</NavLink></li>}
        </ul>
      </nav>

      <div className="header-actions">
        <Link to="/cart" className="cart">🛒 Корзина ({count})</Link>
        {user ? (
          <div className="auth-bar">
            <span className="user-name">{user.name}</span>
            <span className="user-role">({ROLE_LABELS[user.role] ?? user.role})</span>
            <button type="button" onClick={logout}>Выйти</button>
          </div>
        ) : (
          <div className="auth-bar">
            <Link to="/login">Вход</Link>
            <Link to="/register">Регистрация</Link>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
