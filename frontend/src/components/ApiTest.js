import React, { useState } from 'react';
import { authAPI, categoriesAPI, productsAPI, adminAPI, sellerAPI, clientAPI } from '../utils/api';
import styled from 'styled-components';

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: Arial, sans-serif;
`;

const Section = styled.div`
  margin-bottom: 30px;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: #f9f9f9;
`;

const Title = styled.h2`
  color: #333;
  margin-bottom: 15px;
  font-size: 1.5em;
`;

const Button = styled.button`
  background: #007bff;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  margin: 5px;
  font-size: 14px;

  &:hover {
    background: #0056b3;
  }

  &:disabled {
    background: #6c757d;
    cursor: not-allowed;
  }
`;

const Result = styled.div`
  margin-top: 10px;
  padding: 10px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 12px;
  white-space: pre-wrap;
  max-height: 300px;
  overflow-y: auto;
`;

const SuccessResult = styled(Result)`
  background: #d4edda;
  border: 1px solid #c3e6cb;
  color: #155724;
`;

const ErrorResult = styled(Result)`
  background: #f8d7da;
  border: 1px solid #f5c6cb;
  color: #721c24;
`;

const Input = styled.input`
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  margin: 5px;
  width: 200px;
`;

const ApiTest = () => {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState({});

  const testApi = async (name, apiCall) => {
    setLoading(prev => ({ ...prev, [name]: true }));
    try {
      const response = await apiCall();
      setResults(prev => ({
        ...prev,
        [name]: {
          success: true,
          data: response.data,
          status: response.status,
        }
      }));
    } catch (error) {
      setResults(prev => ({
        ...prev,
        [name]: {
          success: false,
          error: error.response?.data || error.message,
          status: error.response?.status,
        }
      }));
    } finally {
      setLoading(prev => ({ ...prev, [name]: false }));
    }
  };

  const renderResult = (name) => {
    const result = results[name];
    if (!result) return null;

    if (result.success) {
      return (
        <SuccessResult>
          Статус: {result.status}
          {JSON.stringify(result.data, null, 2)}
        </SuccessResult>
      );
    } else {
      return (
        <ErrorResult>
          Статус: {result.status}
          {JSON.stringify(result.error, null, 2)}
        </ErrorResult>
      );
    }
  };

  return (
    <Container>
      <Title>🧪 Тестирование API</Title>

      <Section>
        <Title>🔗 Подключение к API</Title>
        <Button
          onClick={() => testApi('health', () => fetch('http://localhost:3001/health').then(r => r.json()))}
          disabled={loading.health}
        >
          {loading.health ? 'Проверка...' : 'Проверить подключение'}
        </Button>
        {renderResult('health')}
      </Section>

      <Section>
        <Title>📋 Категории</Title>
        <Button
          onClick={() => testApi('categories', () => categoriesAPI.getCategories())}
          disabled={loading.categories}
        >
          {loading.categories ? 'Загрузка...' : 'Получить категории'}
        </Button>
        {renderResult('categories')}
      </Section>

      <Section>
        <Title>🛍️ Товары</Title>
        <Button
          onClick={() => testApi('products', () => productsAPI.getProducts())}
          disabled={loading.products}
        >
          {loading.products ? 'Загрузка...' : 'Получить товары'}
        </Button>
        {renderResult('products')}
      </Section>

      <Section>
        <Title>👤 Аутентификация</Title>
        <div>
          <Input placeholder="Email" id="test-email" defaultValue="test@example.com" />
          <Input placeholder="Пароль" id="test-password" type="password" defaultValue="password123" />
        </div>
        <Button
          onClick={() => {
            const email = document.getElementById('test-email').value;
            const password = document.getElementById('test-password').value;
            testApi('login', () => authAPI.login({ email, password }));
          }}
          disabled={loading.login}
        >
          {loading.login ? 'Вход...' : 'Тест входа'}
        </Button>
        <Button
          onClick={() => testApi('profile', () => authAPI.getProfile())}
          disabled={loading.profile}
        >
          {loading.profile ? 'Загрузка...' : 'Получить профиль'}
        </Button>
        <Button
          onClick={() => testApi('logout', () => authAPI.logout())}
          disabled={loading.logout}
        >
          {loading.logout ? 'Выход...' : 'Выйти'}
        </Button>
        {renderResult('login')}
        {renderResult('profile')}
        {renderResult('logout')}
      </Section>

      <Section>
        <Title>👤 Текущий пользователь</Title>
        <div>
          {localStorage.getItem('user') ? (
            <div>
              <p>Пользователь авторизован:</p>
              <pre>{localStorage.getItem('user')}</pre>
            </div>
          ) : (
            <p>Пользователь не авторизован!</p>
          )}
        </div>
      </Section>

      <Section>
        <Title>👨‍💼 Админ API</Title>
        <Button
          onClick={() => testApi('admin-stats', () => adminAPI.getStats())}
          disabled={loading['admin-stats']}
        >
          {loading['admin-stats'] ? 'Загрузка...' : 'Статистика админа'}
        </Button>
        <Button
          onClick={() => testApi('admin-users', () => adminAPI.getUsers())}
          disabled={loading['admin-users']}
        >
          {loading['admin-users'] ? 'Загрузка...' : 'Пользователи админа'}
        </Button>
        <Button
          onClick={() => testApi('admin-products', () => adminAPI.getProducts())}
          disabled={loading['admin-products']}
        >
          {loading['admin-products'] ? 'Загрузка...' : 'Товары админа'}
        </Button>
        {renderResult('admin-stats')}
        {renderResult('admin-users')}
        {renderResult('admin-products')}
      </Section>

      <Section>
        <Title>👨‍💻 Продавец API</Title>
        <Button
          onClick={() => testApi('seller-stats', () => sellerAPI.getStats())}
          disabled={loading['seller-stats']}
        >
          {loading['seller-stats'] ? 'Загрузка...' : 'Статистика продавца'}
        </Button>
        <Button
          onClick={() => testApi('seller-products', () => sellerAPI.getProducts())}
          disabled={loading['seller-products']}
        >
          {loading['seller-products'] ? 'Загрузка...' : 'Товары продавца'}
        </Button>
        <Button
          onClick={() => testApi('seller-orders', () => sellerAPI.getOrders())}
          disabled={loading['seller-orders']}
        >
          {loading['seller-orders'] ? 'Загрузка...' : 'Заказы продавца'}
        </Button>
        {renderResult('seller-stats')}
        {renderResult('seller-products')}
        {renderResult('seller-orders')}
      </Section>

      <Section>
        <Title>👤 Клиент API</Title>
        <Button
          onClick={() => testApi('client-stats', () => clientAPI.getStats())}
          disabled={loading['client-stats']}
        >
          {loading['client-stats'] ? 'Загрузка...' : 'Статистика клиента'}
        </Button>
        <Button
          onClick={() => testApi('client-bookings', () => clientAPI.getBookings())}
          disabled={loading['client-bookings']}
        >
          {loading['client-bookings'] ? 'Загрузка...' : 'Бронирования клиента'}
        </Button>
        <Button
          onClick={() => testApi('client-favorites', () => clientAPI.getFavorites())}
          disabled={loading['client-favorites']}
        >
          {loading['client-favorites'] ? 'Загрузка...' : 'Избранное клиента'}
        </Button>
        {renderResult('client-stats')}
        {renderResult('client-bookings')}
        {renderResult('client-favorites')}
      </Section>
    </Container>
  );
};

export default ApiTest; 