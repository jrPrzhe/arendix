const axios = require('axios');

const API_URL = 'http://localhost:3001/api';

async function testVisibilityEndpoint() {
  try {
    console.log('🔍 Тестируем endpoint visibility...');
    
    // Сначала нужно получить токен авторизации
    console.log('\n1. Авторизация продавца...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: '4@mail.ru',
      password: '444444' // Попробуем простой пароль
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Авторизация успешна');
    
    // Тест 1: Скрыть товар
    console.log('\n2. Скрываем товар...');
    const hideResponse = await axios.patch(
      `${API_URL}/seller/products/1ea3c52a-dc6c-40f3-aace-0291c49add1d/visibility`,
      { show_in_store: false },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    console.log('Статус:', hideResponse.status);
    console.log('Ответ:', hideResponse.data);
    
    // Тест 2: Показать товар
    console.log('\n3. Показываем товар...');
    const showResponse = await axios.patch(
      `${API_URL}/seller/products/1ea3c52a-dc6c-40f3-aace-0291c49add1d/visibility`,
      { show_in_store: true },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    console.log('Статус:', showResponse.status);
    console.log('Ответ:', showResponse.data);
    
  } catch (error) {
    console.error('❌ Ошибка:', error.response?.data || error.message);
  }
}

testVisibilityEndpoint(); 