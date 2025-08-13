const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testApiConnection() {
  try {
    console.log('🔍 Проверка подключения к API...');
    
    // Тест 1: Проверка доступности сервера
    console.log('1. Проверка доступности сервера...');
    try {
      const response = await axios.get(`${API_BASE_URL}/auth/login`);
      console.log('✅ Сервер отвечает');
    } catch (error) {
      if (error.response && error.response.status === 405) {
        console.log('✅ Сервер отвечает (метод не разрешен - это нормально)');
      } else {
        console.log('❌ Сервер не отвечает:', error.message);
        return;
      }
    }

    // Тест 2: Попытка авторизации
    console.log('2. Тест авторизации...');
    try {
      const loginData = {
        email: 'testclient@test.com',
        password: 'password123'
      };

      const response = await axios.post(`${API_BASE_URL}/auth/login`, loginData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ Авторизация успешна');
      console.log('📋 Ответ:', response.data);
      
      if (response.data.success && response.data.token) {
        console.log('✅ Токен получен:', response.data.token.substring(0, 20) + '...');
        return response.data.token;
      } else {
        console.log('❌ Токен не получен');
        return null;
      }
    } catch (error) {
      console.log('❌ Ошибка авторизации:', error.response?.data || error.message);
      return null;
    }

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
    return null;
  }
}

testApiConnection().catch(console.error); 