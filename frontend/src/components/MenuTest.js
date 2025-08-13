import React, { useState } from 'react';
import styled from 'styled-components';
import { useAuth } from '../utils/authContext';

const TestContainer = styled.div`
  max-width: 800px;
  margin: 50px auto;
  padding: 30px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h1`
  color: #2c3e50;
  margin-bottom: 20px;
  text-align: center;
`;

const TestSection = styled.div`
  margin-bottom: 30px;
  padding: 20px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
`;

const TestButton = styled.button`
  padding: 12px 24px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  margin: 10px;
  transition: background-color 0.3s;

  &:hover {
    background: #2980b9;
  }

  &.success {
    background: #28a745;
    
    &:hover {
      background: #218838;
    }
  }

  &.danger {
    background: #e74c3c;
    
    &:hover {
      background: #c0392b;
    }
  }
`;

const StatusMessage = styled.div`
  padding: 10px;
  margin: 10px 0;
  border-radius: 6px;
  font-weight: 500;

  &.success {
    background: #d4edda;
    color: #155724;
    border: 1px solid #c3e6cb;
  }

  &.error {
    background: #f8d7da;
    color: #721c24;
    border: 1px solid #f5c6cb;
  }

  &.info {
    background: #d1ecf1;
    color: #0c5460;
    border: 1px solid #bee5eb;
  }
`;

const UserInfo = styled.div`
  background: #f8f9fa;
  padding: 15px;
  border-radius: 6px;
  margin: 10px 0;
`;

const MenuTest = () => {
  const { user, isAuthenticated } = useAuth();
  const [testResults, setTestResults] = useState([]);

  const addTestResult = (type, message) => {
    setTestResults(prev => [...prev, { type, message, timestamp: new Date().toLocaleTimeString() }]);
  };

  const testMenuInteraction = () => {
    addTestResult('info', '🧪 Тестирование меню пользователя...');
    
    if (!isAuthenticated) {
      addTestResult('error', '❌ Пользователь не авторизован');
      return;
    }

    addTestResult('success', `✅ Пользователь авторизован: ${user.email} (${user.role})`);
    addTestResult('info', '📋 Инструкции по тестированию меню:');
    addTestResult('info', '1. Нажмите на иконку пользователя в правом верхнем углу');
    addTestResult('info', '2. Меню должно открыться и остаться открытым');
    addTestResult('info', '3. Попробуйте кликнуть на разные пункты меню');
    addTestResult('info', '4. Меню должно закрыться после выбора пункта');
    addTestResult('info', '5. Кликните вне меню - оно должно закрыться');
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <TestContainer>
      <Title>🧪 Тест меню пользователя</Title>
      
      <TestSection>
        <h3>📊 Статус аутентификации</h3>
        {isAuthenticated ? (
          <UserInfo>
            <strong>Авторизован:</strong> Да<br />
            <strong>Email:</strong> {user?.email}<br />
            <strong>Роль:</strong> {user?.role}<br />
            <strong>Имя:</strong> {user?.first_name} {user?.last_name}
          </UserInfo>
        ) : (
          <StatusMessage className="error">
            ❌ Пользователь не авторизован
          </StatusMessage>
        )}
      </TestSection>

      <TestSection>
        <h3>🔧 Тестирование меню</h3>
        <TestButton onClick={testMenuInteraction} disabled={!isAuthenticated}>
          🧪 Тест меню
        </TestButton>
        <TestButton onClick={clearResults} className="danger">
          🗑️ Очистить результаты
        </TestButton>
      </TestSection>

      <TestSection>
        <h3>📋 Результаты тестов</h3>
        {testResults.length === 0 ? (
          <StatusMessage className="info">
            ℹ️ Результаты тестов появятся здесь
          </StatusMessage>
        ) : (
          testResults.map((result, index) => (
            <StatusMessage key={index} className={result.type}>
              <strong>[{result.timestamp}]</strong> {result.message}
            </StatusMessage>
          ))
        )}
      </TestSection>

      <TestSection>
        <h3>📝 Что тестировать</h3>
        <ol>
          <li><strong>Открытие меню:</strong> Кликните на иконку пользователя</li>
          <li><strong>Стабильность:</strong> Меню не должно закрываться сразу</li>
          <li><strong>Навигация:</strong> Кликните на пункты меню</li>
          <li><strong>Закрытие:</strong> Кликните вне меню</li>
          <li><strong>Выход:</strong> Проверьте кнопку "Выйти"</li>
        </ol>
      </TestSection>

      <TestSection>
        <h3>🔍 Возможные проблемы</h3>
        <ul>
          <li><strong>Меню закрывается сразу:</strong> Проблема с обработчиком кликов</li>
          <li><strong>Не открывается:</strong> Проблема с состоянием isUserMenuOpen</li>
          <li><strong>Не закрывается:</strong> Проблема с handleClickOutside</li>
          <li><strong>Неправильная навигация:</strong> Проблема с обработчиками onClick</li>
        </ul>
      </TestSection>
    </TestContainer>
  );
};

export default MenuTest; 