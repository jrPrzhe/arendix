import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../utils/authContext';

const ProtectedRoute = ({ children, requireAuth = true, roles = [] }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Отладочная информация
  useEffect(() => {
    console.log('🔒 ProtectedRoute - Проверка доступа:', {
      path: location.pathname,
      requireAuth,
      roles,
      user: user ? {
        id: user.id,
        email: user.email,
        role: user.role
      } : null,
      loading,
      hasToken: !!localStorage.getItem('token')
    });
  }, [location.pathname, requireAuth, roles, user, loading]);

  // Показываем загрузку пока проверяем аутентификацию
  if (loading) {
    console.log('⏳ ProtectedRoute - Загрузка...');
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
    console.log('❌ ProtectedRoute - Пользователь не авторизован, редирект на /login');
    // Сохраняем текущий путь для редиректа после входа
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Если пользователь авторизован, но не должен быть на этой странице (например, на странице входа)
  if (!requireAuth && user) {
    console.log('🔄 ProtectedRoute - Пользователь авторизован, редирект на /');
    return <Navigate to="/" replace />;
  }

  // Проверка ролей
  if (roles.length > 0 && user && !roles.includes(user.role)) {
    console.log('🚫 ProtectedRoute - Недостаточно прав, редирект на /');
    return <Navigate to="/" replace />;
  }

  console.log('✅ ProtectedRoute - Доступ разрешен');
  return children;
};

export default ProtectedRoute; 