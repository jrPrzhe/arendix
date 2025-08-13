const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testDebugUpdate() {
  try {
    console.log('🧪 Отладочный тест обновления товара...\n');

    // 1. Авторизация
    console.log('1. Авторизация...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'seller@arenda.com',
      password: 'seller123'
    });
    
    if (loginResponse.data.message !== 'Успешный вход') {
      console.log('❌ Ошибка авторизации:', loginResponse.data);
      return;
    }
    
    const authToken = loginResponse.data.token;
    console.log('✅ Авторизация успешна');

    // 2. Получение товаров
    console.log('\n2. Получение товаров...');
    const productsResponse = await axios.get(`${API_BASE_URL}/seller/products`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (!productsResponse.data.success || productsResponse.data.products.length === 0) {
      console.log('❌ Нет товаров для тестирования');
      return;
    }

    const product = productsResponse.data.products[0];
    console.log(`✅ Найден товар: ${product.title} (ID: ${product.id})`);

    // 3. Тест обновления с минимальными данными
    console.log('\n3. Тест обновления с минимальными данными...');
    const updateData = {
      title: `${product.title} (тест)`,
      description: 'Тестовое описание',
      price_per_day: 1000,
      category_id: product.category_id || '550e8400-e29b-41d4-a716-446655440000',
      pickup_address: 'Москва, ул. Тестовая, 1',
      deposit_amount: 5000,
      min_rental_days: 1
    };

    console.log('Отправляемые данные:', JSON.stringify(updateData, null, 2));

    try {
      const updateResponse = await axios.put(`${API_BASE_URL}/seller/products/${product.id}`, updateData, {
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}` 
        }
      });
      console.log('✅ Обновление успешно');
      console.log('Ответ:', JSON.stringify(updateResponse.data, null, 2));
    } catch (error) {
      console.log('❌ Ошибка обновления:');
      console.log('Статус:', error.response?.status);
      console.log('Данные:', JSON.stringify(error.response?.data, null, 2));
      console.log('Сообщение:', error.message);
    }

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testDebugUpdate(); 