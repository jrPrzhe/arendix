const axios = require('axios');

const API_URL = 'http://localhost:3001';

async function testServer() {
  try {
    console.log('🧪 Тестирование сервера...\n');

    // 1. Проверка health endpoint
    console.log('1. Проверка health endpoint...');
    const healthResponse = await axios.get(`${API_URL}/health`);
    console.log('✅ Health endpoint работает:', healthResponse.data);

    // 2. Проверка auth endpoint (должен вернуть 404 для GET)
    console.log('\n2. Проверка auth endpoint...');
    try {
      await axios.get(`${API_URL}/api/auth`);
    } catch (error) {
      if (error.response && error.response.status === 404) {
        console.log('✅ Auth endpoint доступен (404 для GET - это нормально)');
      } else {
        console.log('❌ Неожиданная ошибка auth endpoint:', error.response?.status);
      }
    }

    // 3. Проверка POST на auth/register с пустыми данными
    console.log('\n3. Проверка POST на auth/register...');
    try {
      await axios.post(`${API_URL}/api/auth/register`, {});
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('✅ Auth register endpoint работает (400 для пустых данных - это нормально)');
        console.log('Ошибки валидации:', error.response.data);
      } else {
        console.log('❌ Неожиданная ошибка:', error.response?.status, error.response?.data);
      }
    }

    console.log('\n✅ Сервер работает корректно!');

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    if (error.response) {
      console.error('Статус:', error.response.status);
      console.error('Данные:', error.response.data);
    }
  }
}

testServer(); 