import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../utils/authContext';

const ProtectedRoute = ({ children, requireAuth = true, roles = [] }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Показываем загрузку пока проверяем аутентификацию
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '50vh' 
      }}>
        <div>Загрузка...</div>
      </div>
    );
  }

  // Если требуется аутентификация, но пользователь не авторизован
  if (requireAuth && !user) {
    // Сохраняем текущий путь для редиректа после входа
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Если пользователь авторизован, но не должен быть на этой странице (например, на странице входа)
  if (!requireAuth && user) {
    return <Navigate to="/" replace />;
  }

  // Проверка ролей
  if (roles.length > 0 && user && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute; 