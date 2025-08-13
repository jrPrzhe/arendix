const axios = require('axios');

// Конфигурация
const API_BASE_URL = 'http://localhost:3001/api';
const TEST_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIwYTIxYjVmYy1jZDU3LTQ0MWQtOTgzZS1kYmJmZTZmNjJiZTEiLCJpYXQiOjE3NTQ0MTExOTgsImV4cCI6MTc1NDQ5NzU5OH0.Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8'; // Замените на реальный токен

// Создаем экземпляр axios с токеном
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${TEST_TOKEN}`
  }
});

async function testSellerSettingsAPI() {
  try {
    console.log('🔍 Тестирование API настроек продавца с токеном...\n');

    // 1. Тестируем API категорий
    console.log('1. Тестируем API категорий:');
    try {
      const response = await api.get('/seller-settings/categories');
      console.log('   ✅ Успех:', response.status);
      console.log('   📋 Данные:', response.data);
    } catch (error) {
      console.log('   ❌ Ошибка:', error.response?.status, error.response?.data);
    }

    // 2. Тестируем API расписания
    console.log('\n2. Тестируем API расписания:');
    try {
      const response = await api.get('/seller-settings/schedule');
      console.log('   ✅ Успех:', response.status);
      console.log('   📅 Данные:', response.data);
    } catch (error) {
      console.log('   ❌ Ошибка:', error.response?.status, error.response?.data);
    }

    // 3. Тестируем API баннера
    console.log('\n3. Тестируем API баннера:');
    try {
      const response = await api.get('/seller-settings/banner');
      console.log('   ✅ Успех:', response.status);
      console.log('   🖼️ Данные:', response.data);
    } catch (error) {
      console.log('   ❌ Ошибка:', error.response?.status, error.response?.data);
    }

    // 4. Тестируем API геолокации
    console.log('\n4. Тестируем API геолокации:');
    try {
      const response = await api.get('/seller-settings/location');
      console.log('   ✅ Успех:', response.status);
      console.log('   📍 Данные:', response.data);
    } catch (error) {
      console.log('   ❌ Ошибка:', error.response?.status, error.response?.data);
    }

    // 5. Тестируем API адресов
    console.log('\n5. Тестируем API адресов:');
    try {
      const response = await api.get('/seller-settings/addresses');
      console.log('   ✅ Успех:', response.status);
      console.log('   🏠 Данные:', response.data);
    } catch (error) {
      console.log('   ❌ Ошибка:', error.response?.status, error.response?.data);
    }

    // 6. Тестируем API статистики
    console.log('\n6. Тестируем API статистики:');
    try {
      const response = await api.get('/seller/stats');
      console.log('   ✅ Успех:', response.status);
      console.log('   📊 Данные:', response.data);
    } catch (error) {
      console.log('   ❌ Ошибка:', error.response?.status, error.response?.data);
    }

    console.log('\n✅ Тестирование завершено!');

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

// Функция для получения токена через логин
async function getTokenByLogin() {
  try {
    console.log('🔐 Получение токена через логин...');
    
    const loginData = {
      email: 'seller-booking-1754411179802@example.com', // Email тестового продавца
      password: 'password123' // Пароль (замените на реальный)
    };

    const response = await axios.post(`${API_BASE_URL}/auth/login`, loginData);
    
    if (response.data.token) {
      console.log('✅ Токен получен:', response.data.token.substring(0, 50) + '...');
      return response.data.token;
    } else {
      console.log('❌ Токен не получен:', response.data);
      return null;
    }
  } catch (error) {
    console.log('❌ Ошибка логина:', error.response?.status, error.response?.data);
    return null;
  }
}

// Основная функция
async function main() {
  console.log('🚀 Запуск тестирования API...\n');
  
  // Сначала пытаемся получить токен
  const token = await getTokenByLogin();
  
  if (token) {
    // Обновляем заголовок с полученным токеном
    api.defaults.headers.Authorization = `Bearer ${token}`;
    console.log('🔑 Используем полученный токен для тестирования\n');
  } else {
    console.log('⚠️ Используем тестовый токен (может не работать)\n');
  }
  
  // Тестируем API
  await testSellerSettingsAPI();
}

main();
