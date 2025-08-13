const axios = require('axios');

const API_URL = 'http://localhost:3003';

async function testSimpleAuth() {
  try {
    console.log('🧪 Тестирование простого сервера аутентификации...\n');

    const email = `test${Date.now()}@test.com`;
    
    console.log('📧 Email:', email);

    // 1. Регистрация
    console.log('\n1. Регистрация пользователя...');
    const registerResponse = await axios.post(`${API_URL}/api/auth/register`, {
      email: email,
      password: '123456',
      first_name: 'Test',
      last_name: 'User',
      phone: '+1234567890',
      role: 'client'
    });
    
    console.log('✅ Регистрация успешна:', registerResponse.data);

    // 2. Вход
    console.log('\n2. Вход пользователя...');
    const loginResponse = await axios.post(`${API_URL}/api/auth/login`, {
      email: email,
      password: '123456'
    });
    
    console.log('✅ Вход успешен:', loginResponse.data);

    const token = loginResponse.data.token;

    // 3. Проверка токена
    console.log('\n3. Проверка токена...');
    console.log('Токен:', token.substring(0, 50) + '...');
    console.log('Пользователь:', loginResponse.data.user);

    console.log('\n✅ Все тесты пройдены успешно!');

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    if (error.response) {
      console.error('Статус:', error.response.status);
      console.error('Данные:', error.response.data);
    }
  }
}

testSimpleAuth(); 