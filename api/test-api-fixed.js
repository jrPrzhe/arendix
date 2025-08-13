const axios = require('axios');

const API_URL = 'http://localhost:3001';

async function testAPI() {
  console.log('🧪 Тестирование API после исправлений...\n');

  try {
    // Тест подключения
    console.log('1. Проверка подключения к API...');
    const healthResponse = await axios.get(`${API_URL}/api/health`);
    console.log('✅ Подключение к API:', healthResponse.data);

    // Тест категорий
    console.log('\n2. Тест получения категорий...');
    const categoriesResponse = await axios.get(`${API_URL}/api/categories`);
    console.log('✅ Категории:', categoriesResponse.data);

    // Тест товаров
    console.log('\n3. Тест получения товаров...');
    const productsResponse = await axios.get(`${API_URL}/api/products`);
    console.log('✅ Товары:', productsResponse.data);

    // Тест регистрации
    console.log('\n4. Тест регистрации...');
    const registerResponse = await axios.post(`${API_URL}/api/auth/register`, {
      email: 'test@example.com',
      password: 'testpassword123',
      first_name: 'Тест',
      last_name: 'Пользователь',
      phone: '+79001234567',
      role: 'client'
    });
    console.log('✅ Регистрация:', registerResponse.data);

  } catch (error) {
    console.error('❌ Ошибка:', error.response?.data || error.message);
  }
}

testAPI(); 