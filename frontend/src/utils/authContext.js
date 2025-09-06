import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from './api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth должен использоваться внутри AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Проверка токена при загрузке приложения
  useEffect(() => {
    const checkAuth = async () => {
      console.log('🔍 AuthContext - Начало проверки аутентификации...');
      const token = localStorage.getItem('token');
      console.log('🔑 AuthContext - Токен в localStorage:', token ? 'Присутствует' : 'Отсутствует');
      
      if (token) {
        try {
          console.log('📡 AuthContext - Отправка запроса к /auth/me...');
          const response = await authAPI.getProfile();
          console.log('✅ AuthContext - Ответ от /auth/me:', response.data);
          
          // API возвращает { user } без поля success
          if (response.data.user) {
            console.log('👤 AuthContext - Пользователь найден:', response.data.user);
            setUser(response.data.user);
          } else {
            console.log('❌ AuthContext - Пользователь не найден в ответе');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        } catch (error) {
          console.error('❌ AuthContext - Ошибка проверки аутентификации:', error);
          console.error('❌ AuthContext - Детали ошибки:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
          });
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      } else {
        console.log('⚠️ AuthContext - Токен отсутствует');
      }
      
      console.log('🏁 AuthContext - Завершение проверки аутентификации');
      setLoading(false);
    };

    checkAuth();
  }, []);

  // Вход в систему
  const login = async (credentials) => {
    try {
      setError(null);
      const response = await authAPI.login(credentials);
      
      // API возвращает { message, token, user } без поля success
      if (response.data.token && response.data.user) {
        const { token, user } = response.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        setUser(user);
        return { success: true, user };
      } else {
        setError(response.data.error || 'Ошибка входа');
        return { success: false, error: response.data.error };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Ошибка входа в систему';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Регистрация
  const register = async (userData) => {
    try {
      setError(null);
      const response = await authAPI.register(userData);
      
      // API возвращает { message, user } без поля success и token
      if (response.data.user) {
        const { user } = response.data;
        // При регистрации токен не возвращается, нужно войти отдельно
        // Не устанавливаем пользователя, так как нужно войти отдельно
        return { success: true, user };
      } else {
        setError(response.data.error || 'Ошибка регистрации');
        return { success: false, error: response.data.error };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Ошибка регистрации';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Выход из системы
  const logout = async () => {
    console.log('🔐 Выполняется выход из системы...');
    try {
      // Вызываем API для выхода
      await authAPI.logout();
      console.log('✅ Выход через API выполнен');
    } catch (error) {
      console.log('⚠️ Ошибка при выходе через API:', error.message);
      // Продолжаем выход даже если API недоступен
    }
    
    // Очищаем локальное хранилище
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setError(null);
    console.log('✅ Выход выполнен');
  };

  // Запрос сброса пароля
  const forgotPassword = async (email) => {
    try {
      setError(null);
      const response = await authAPI.forgotPassword(email);
      
      // API возвращает { message } без поля success
      if (response.data.message) {
        return { success: true };
      } else {
        setError(response.data.error || 'Ошибка запроса сброса пароля');
        return { success: false, error: response.data.error };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Ошибка запроса сброса пароля';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Сброс пароля
  const resetPassword = async (token, password) => {
    try {
      setError(null);
      const response = await authAPI.resetPassword(token, password);
      
      // API возвращает { message } без поля success
      if (response.data.message) {
        return { success: true };
      } else {
        setError(response.data.error || 'Ошибка сброса пароля');
        return { success: false, error: response.data.error };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Ошибка сброса пароля';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Подтверждение email
  const verifyEmail = async (token) => {
    try {
      setError(null);
      const response = await authAPI.verifyEmail(token);
      
      // API возвращает { message, user } без поля success
      if (response.data.message) {
        // Обновляем пользователя, если он авторизован
        if (user) {
          setUser({ ...user, email_verified: true });
          localStorage.setItem('user', JSON.stringify({ ...user, email_verified: true }));
        }
        return { success: true };
      } else {
        setError(response.data.error || 'Ошибка подтверждения email');
        return { success: false, error: response.data.error };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Ошибка подтверждения email';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Обновление профиля пользователя
  const updateProfile = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  // Очистка ошибки
  const clearError = () => {
    setError(null);
  };

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
    verifyEmail,
    updateProfile,
    clearError,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isSeller: user?.role === 'seller',
    isClient: user?.role === 'client',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 