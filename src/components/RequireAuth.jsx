// Защищённый маршрут: гостя — на /login, чужую роль — «Недостаточно прав».
// Это удобство интерфейса, а не защита: настоящая проверка прав — на сервере.
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RequireAuth({ roles, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (roles && !roles.includes(user.role)) {
    return (
      <section>
        <h1>Нет доступа</h1>
        <p role="alert">Недостаточно прав для этой страницы.</p>
      </section>
    );
  }
  return children;
}
