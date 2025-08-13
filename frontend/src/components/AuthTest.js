import React from 'react';
import styled from 'styled-components';
import { useAuth } from '../utils/authContext';

const TestContainer = styled.div`
  max-width: 800px;
  margin: 2rem auto;
  padding: 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const TestSection = styled.div`
  margin-bottom: 2rem;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
`;

const TestTitle = styled.h3`
  color: #374151;
  margin-bottom: 1rem;
`;

const TestInfo = styled.div`
  background: #f9fafb;
  padding: 1rem;
  border-radius: 6px;
  margin-bottom: 1rem;
  font-family: monospace;
  font-size: 0.875rem;
`;

const TestButton = styled.button`
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  cursor: pointer;
  margin-right: 1rem;
  margin-bottom: 0.5rem;
  
  &:hover {
    background: #2563eb;
  }
  
  &.danger {
    background: #dc2626;
    
    &:hover {
      background: #b91c1c;
    }
  }
`;

const StatusBadge = styled.span`
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  
  &.success {
    background: #d1fae5;
    color: #065f46;
  }
  
  &.error {
    background: #fee2e2;
    color: #dc2626;
  }
  
  &.warning {
    background: #fef3c7;
    color: #92400e;
  }
  
  &.info {
    background: #dbeafe;
    color: #1e40af;
  }
`;

const AuthTest = () => {
  const { 
    user, 
    loading, 
    error, 
    isAuthenticated, 
    isAdmin, 
    isSeller, 
    isClient,
    login,
    logout,
    clearError
  } = useAuth();

  const testLogin = async () => {
    try {
      const result = await login({
        email: 'test@example.com',
        password: 'testpassword123'
      });
      
      if (result.success) {
        alert('Тестовый вход выполнен успешно!');
      } else {
        alert('Ошибка входа: ' + result.error);
      }
    } catch (error) {
      alert('Ошибка при входе: ' + error.message);
    }
  };

  const testLogout = async () => {
    try {
      await logout();
      alert('Выход выполнен успешно!');
    } catch (error) {
      alert('Ошибка при выходе: ' + error.message);
    }
  };

  const clearErrors = () => {
    clearError();
    alert('Ошибки очищены');
  };

  return (
    <TestContainer>
      <h1>🔐 Тест системы аутентификации</h1>
      
      <TestSection>
        <TestTitle>Статус аутентификации</TestTitle>
        <TestInfo>
          <div>Загрузка: {loading ? 'Да' : 'Нет'}</div>
          <div>Аутентифицирован: {isAuthenticated ? 'Да' : 'Нет'}</div>
          <div>Ошибка: {error || 'Нет'}</div>
        </TestInfo>
        
        <div>
          <StatusBadge className={loading ? 'warning' : 'info'}>
            {loading ? 'Загрузка...' : 'Готов'}
          </StatusBadge>
          
          <StatusBadge className={isAuthenticated ? 'success' : 'error'}>
            {isAuthenticated ? 'Авторизован' : 'Не авторизован'}
          </StatusBadge>
          
          {error && (
            <StatusBadge className="error">
              Ошибка
            </StatusBadge>
          )}
        </div>
      </TestSection>

      <TestSection>
        <TestTitle>Информация о пользователе</TestTitle>
        {user ? (
          <TestInfo>
            <div>ID: {user.id}</div>
            <div>Email: {user.email}</div>
            <div>Роль: {user.role}</div>
            <div>Имя: {user.first_name} {user.last_name}</div>
            <div>Email подтвержден: {user.email_verified ? 'Да' : 'Нет'}</div>
          </TestInfo>
        ) : (
          <TestInfo>Пользователь не авторизован</TestInfo>
        )}
        
        <div>
          <StatusBadge className={isAdmin ? 'success' : 'info'}>
            {isAdmin ? 'Админ' : 'Не админ'}
          </StatusBadge>
          
          <StatusBadge className={isSeller ? 'success' : 'info'}>
            {isSeller ? 'Продавец' : 'Не продавец'}
          </StatusBadge>
          
          <StatusBadge className={isClient ? 'success' : 'info'}>
            {isClient ? 'Клиент' : 'Не клиент'}
          </StatusBadge>
        </div>
      </TestSection>

      <TestSection>
        <TestTitle>Действия</TestTitle>
        <div>
          <TestButton onClick={testLogin}>
            🔐 Тестовый вход
          </TestButton>
          
          <TestButton onClick={testLogout} className="danger">
            🚪 Выход
          </TestButton>
          
          <TestButton onClick={clearErrors}>
            🧹 Очистить ошибки
          </TestButton>
        </div>
      </TestSection>

      <TestSection>
        <TestTitle>Локальное хранилище</TestTitle>
        <TestInfo>
          <div>Токен: {localStorage.getItem('token') ? 'Есть' : 'Нет'}</div>
          <div>Пользователь: {localStorage.getItem('user') ? 'Есть' : 'Нет'}</div>
        </TestInfo>
        
        <div>
          <TestButton onClick={() => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.reload();
          }}>
            🗑️ Очистить хранилище
          </TestButton>
          
          <TestButton onClick={() => window.location.reload()}>
            🔄 Перезагрузить страницу
          </TestButton>
        </div>
      </TestSection>

      <TestSection>
        <TestTitle>Отладка</TestTitle>
        <TestInfo>
          <div>User Agent: {navigator.userAgent}</div>
          <div>URL: {window.location.href}</div>
          <div>Время: {new Date().toLocaleString()}</div>
        </TestInfo>
      </TestSection>
    </TestContainer>
  );
};

export default AuthTest;
