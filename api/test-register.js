const axios = require('axios');

const API_URL = 'http://localhost:3001/api';

async function testRegister() {
  try {
    console.log('🧪 Тестирование регистрации...\n');

    // Генерируем уникальный email
    const timestamp = Date.now();
    const email = `test${timestamp}@test.com`;
    
    console.log('📧 Email для теста:', email);

    // 1. Регистрация
    console.log('\n1. Регистрация пользователя...');
    const registerResponse = await axios.post(`${API_URL}/auth/register`, {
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
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: email,
      password: '123456'
    });
    
    console.log('✅ Вход успешен:', loginResponse.data);

    const token = loginResponse.data.token;

    // 3. Проверка профиля
    console.log('\n3. Проверка профиля...');
    const profileResponse = await axios.get(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('✅ Профиль получен:', profileResponse.data);

    console.log('\n✅ Все тесты пройдены успешно!');

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    if (error.response) {
      console.error('Статус:', error.response.status);
      console.error('Данные:', error.response.data);
    }
  }
}

testRegister(); 