const axios = require('axios');

const API_URL = 'http://localhost:3001/api';

async function testAuth() {
  try {
    console.log('🧪 Тестирование авторизации...\n');

    // 1. Регистрация
    console.log('1. Регистрация пользователя...');
    const registerResponse = await axios.post(`${API_URL}/auth/register`, {
      email: 'test2@test.com',
      password: '123456',
      first_name: 'Test',
      last_name: 'User',
      phone: '+1234567890',
      role: 'client'
    });
    console.log('✅ Регистрация успешна:', registerResponse.data);

    // 2. Вход
    console.log('\n2. Вход пользователя...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'test2@test.com',
      password: '123456'
    });
    console.log('✅ Вход успешен:', loginResponse.data);

    const token = loginResponse.data.token;

    // 3. Проверка профиля
    console.log('\n3. Проверка профиля...');
    const profileResponse = await axios.get(`${API_URL}/auth/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Профиль получен:', profileResponse.data);

    // 4. Проверка сохранения токена
    console.log('\n4. Проверка сохранения токена...');
    console.log('Токен:', token.substring(0, 50) + '...');
    console.log('Пользователь:', profileResponse.data.user);

    console.log('\n✅ Все тесты пройдены успешно!');

  } catch (error) {
    console.error('❌ Ошибка:', error.response?.data || error.message);
  }
}

testAuth(); 