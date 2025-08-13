const axios = require('axios');

const API_URL = 'http://localhost:3002';

async function testDB() {
  try {
    console.log('🧪 Тестирование БД через сервер...\n');

    // 1. Тест подключения к БД
    console.log('1. Тест подключения к БД...');
    const dbResponse = await axios.post(`${API_URL}/test-db`);
    console.log('✅ БД тест:', dbResponse.data);

    // 2. Тест создания пользователя
    console.log('\n2. Тест создания пользователя...');
    const email = `test${Date.now()}@test.com`;
    const userResponse = await axios.post(`${API_URL}/test-create-user`, {
      email: email,
      password: '123456',
      first_name: 'Test',
      last_name: 'User',
      phone: '+1234567890',
      role: 'client'
    });
    console.log('✅ Создание пользователя:', userResponse.data);

    console.log('\n✅ Все тесты пройдены успешно!');

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    if (error.response) {
      console.error('Статус:', error.response.status);
      console.error('Данные:', error.response.data);
    }
  }
}

testDB(); 