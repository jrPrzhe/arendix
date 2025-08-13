const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function debugAuth() {
  try {
    console.log('🔍 Детальная отладка авторизации...\n');

    // Тест 1: Проверка структуры запроса
    console.log('1️⃣ Тест структуры запроса...');
    const testData = {
      email: 'client@arenda.com',
      password: 'client123'
    };
    console.log('Отправляемые данные:', JSON.stringify(testData, null, 2));

    // Тест 2: Попытка входа с детальным логированием
    console.log('\n2️⃣ Попытка входа...');
    try {
      const response = await axios.post(`${API_BASE}/auth/login`, testData, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });
      
      console.log('✅ Ответ получен:');
      console.log('Статус:', response.status);
      console.log('Заголовки:', response.headers);
      console.log('Данные:', JSON.stringify(response.data, null, 2));
      
    } catch (error) {
      console.log('❌ Ошибка запроса:');
      console.log('Тип ошибки:', error.name);
      console.log('Сообщение:', error.message);
      
      if (error.response) {
        console.log('Статус ответа:', error.response.status);
        console.log('Заголовки ответа:', error.response.headers);
        console.log('Данные ответа:', JSON.stringify(error.response.data, null, 2));
      } else if (error.request) {
        console.log('Запрос был отправлен, но ответ не получен');
        console.log('Детали запроса:', error.request);
      } else {
        console.log('Ошибка настройки запроса:', error.message);
      }
    }

    // Тест 3: Проверка регистрации
    console.log('\n3️⃣ Тест регистрации нового пользователя...');
    const registerData = {
      email: 'debug@test.com',
      password: 'debug123',
      first_name: 'Debug',
      last_name: 'User',
      phone: '+7-999-999-99-99',
      role: 'client'
    };
    
    try {
      const registerResponse = await axios.post(`${API_BASE}/auth/register`, registerData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log('✅ Регистрация успешна:', registerResponse.data);
      
      // Тест 4: Вход с новым пользователем
      console.log('\n4️⃣ Тест входа с новым пользователем...');
      const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: 'debug@test.com',
        password: 'debug123'
      });
      
      console.log('✅ Вход с новым пользователем успешен:', {
        message: loginResponse.data.message,
        user: loginResponse.data.user.email,
        token: loginResponse.data.token ? 'Получен' : 'Отсутствует'
      });
      
    } catch (error) {
      console.log('❌ Ошибка регистрации/входа:', error.response?.data || error.message);
    }

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

debugAuth(); 