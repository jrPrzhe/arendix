import React, { useState, useEffect } from 'react';
import { useAuth } from '../utils/authContext';
import { sellersAPI } from '../utils/api';

const AuthDebug = () => {
  const { user, isAuthenticated, isSeller } = useAuth();
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const addResult = (type, message) => {
    setTestResults(prev => [...prev, { type, message, timestamp: new Date().toLocaleTimeString() }]);
  };

  const testAuth = () => {
    addResult('info', '🔍 Проверка аутентификации...');
    
    if (!isAuthenticated) {
      addResult('error', '❌ Пользователь не аутентифицирован');
      return;
    }

    addResult('success', `✅ Пользователь аутентифицирован: ${user.email}`);
    addResult('info', `👤 Роль: ${user.role}`);
    addResult('info', `🆔 ID: ${user.id}`);
    
    if (isSeller) {
      addResult('success', '✅ Пользователь является продавцом');
    } else {
      addResult('error', '❌ Пользователь не является продавцом');
    }
  };

  const testToken = () => {
    addResult('info', '🔑 Проверка JWT токена...');
    
    const token = localStorage.getItem('token');
    if (!token) {
      addResult('error', '❌ JWT токен не найден в localStorage');
      return;
    }

    addResult('success', '✅ JWT токен найден в localStorage');
    addResult('info', `🔑 Токен: ${token.substring(0, 20)}...`);
    
    // Проверяем заголовки запроса
    const headers = new Headers();
    headers.append('Authorization', `Bearer ${token}`);
    addResult('info', `📋 Заголовок Authorization: Bearer ${token.substring(0, 20)}...`);
  };

  const testAPI = async () => {
    addResult('info', '🌐 Тестирование API настроек продавца...');
    setLoading(true);
    
    try {
      // Тестируем API категорий
      addResult('info', '📋 Тестируем API категорий...');
      const categoriesRes = await sellersAPI.getCategorySettings();
      addResult('success', `✅ API категорий: ${categoriesRes.data?.categories?.length || 0} категорий`);
      
      // Тестируем API расписания
      addResult('info', '📅 Тестируем API расписания...');
      const scheduleRes = await sellersAPI.getSchedule();
      addResult('success', `✅ API расписания: ${scheduleRes.data?.schedule?.length || 0} дней`);
      
      // Тестируем API баннера
      addResult('info', '🖼️ Тестируем API баннера...');
      const bannerRes = await sellersAPI.getBanner();
      addResult('success', `✅ API баннера: ${bannerRes.data?.banner ? 'найден' : 'не найден'}`);
      
      // Тестируем API геолокации
      addResult('info', '📍 Тестируем API геолокации...');
      const locationRes = await sellersAPI.getLocation();
      addResult('success', `✅ API геолокации: ${locationRes.data?.location ? 'найдена' : 'не найдена'}`);
      
      // Тестируем API адресов
      addResult('info', '🏠 Тестируем API адресов...');
      const addressesRes = await sellersAPI.getAddresses();
      addResult('success', `✅ API адресов: ${addressesRes.data?.addresses?.length || 0} адресов`);
      
      // Тестируем API статистики
      addResult('info', '📊 Тестируем API статистики...');
      const statsRes = await sellersAPI.getStats();
      addResult('success', `✅ API статистики: ${statsRes.data?.stats ? 'получена' : 'не получена'}`);
      
    } catch (error) {
      addResult('error', `❌ Ошибка API: ${error.message}`);
      
      if (error.response) {
        addResult('error', `📊 Статус: ${error.response.status}`);
        addResult('error', `📋 Данные: ${JSON.stringify(error.response.data)}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setTestResults([]);
  };

  useEffect(() => {
    testAuth();
  }, []);

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>🔐 Отладка аутентификации</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <button 
          onClick={testAuth} 
          style={{ marginRight: '10px', padding: '10px 15px' }}
        >
          🔍 Проверить аутентификацию
        </button>
        
        <button 
          onClick={testToken} 
          style={{ marginRight: '10px', padding: '10px 15px' }}
        >
          🔑 Проверить токен
        </button>
        
        <button 
          onClick={testAPI} 
          disabled={loading}
          style={{ marginRight: '10px', padding: '10px 15px' }}
        >
          {loading ? '⏳ Тестируем...' : '🌐 Тестировать API'}
        </button>
        
        <button 
          onClick={clearResults} 
          style={{ padding: '10px 15px' }}
        >
          🗑️ Очистить
        </button>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h3>📊 Текущее состояние:</h3>
        <div style={{ 
          padding: '15px', 
          backgroundColor: '#f8f9fa', 
          borderRadius: '5px',
          fontFamily: 'monospace'
        }}>
          <div>Аутентифицирован: {isAuthenticated ? '✅ Да' : '❌ Нет'}</div>
          <div>Роль: {user?.role || 'Не определено'}</div>
          <div>Email: {user?.email || 'Не определено'}</div>
          <div>ID: {user?.id || 'Не определено'}</div>
          <div>Продавец: {isSeller ? '✅ Да' : '❌ Нет'}</div>
        </div>
      </div>

      <div>
        <h3>📋 Результаты тестов:</h3>
        {testResults.length === 0 ? (
          <div style={{ color: '#6c757d', fontStyle: 'italic' }}>
            Нажмите кнопки выше для запуска тестов
          </div>
        ) : (
          <div style={{ 
            maxHeight: '400px', 
            overflowY: 'auto',
            border: '1px solid #dee2e6',
            borderRadius: '5px',
            padding: '10px'
          }}>
            {testResults.map((result, index) => (
              <div 
                key={index} 
                style={{ 
                  marginBottom: '8px',
                  padding: '8px',
                  backgroundColor: result.type === 'error' ? '#f8d7da' : 
                                 result.type === 'success' ? '#d4edda' : '#d1ecf1',
                  borderRadius: '3px',
                  borderLeft: `4px solid ${
                    result.type === 'error' ? '#dc3545' : 
                    result.type === 'success' ? '#28a745' : '#17a2b8'
                  }`
                }}
              >
                <div style={{ fontWeight: 'bold' }}>
                  {result.type === 'error' ? '❌' : 
                   result.type === 'success' ? '✅' : 'ℹ️'} {result.message}
                </div>
                <div style={{ fontSize: '12px', color: '#6c757d' }}>
                  {result.timestamp}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthDebug;
