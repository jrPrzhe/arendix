const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const API_BASE_URL = 'http://localhost:3001/api';

async function testSimpleUpload() {
  try {
    console.log('🧪 Простой тест загрузки...\n');

    // 1. Проверка доступности сервера
    console.log('1. Проверка сервера...');
    try {
      const healthResponse = await axios.get('http://localhost:3001/health');
      console.log('✅ Сервер доступен');
    } catch (error) {
      console.log('❌ Сервер недоступен:', error.message);
      return;
    }

    // 2. Авторизация
    console.log('\n2. Авторизация...');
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

    // 3. Получение товаров
    console.log('\n3. Получение товаров...');
    const productsResponse = await axios.get(`${API_BASE_URL}/seller/products`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (!productsResponse.data.success || productsResponse.data.products.length === 0) {
      console.log('❌ Нет товаров для тестирования');
      return;
    }

    const product = productsResponse.data.products[0];
    console.log(`✅ Найден товар: ${product.title}`);

    // 4. Создание простого тестового файла
    const testFile = 'test-simple.txt';
    fs.writeFileSync(testFile, 'Test content');

    // 5. Тест обновления без файла
    console.log('\n4. Тест обновления без файла...');
    const updateData = {
      title: `${product.title} (обновлено)`,
      description: 'Тестовое описание',
      price_per_day: 1000,
      category_id: product.category_id || '550e8400-e29b-41d4-a716-446655440000',
      pickup_address: 'Москва, ул. Тестовая, 1',
      deposit_amount: 5000,
      min_rental_days: 1
    };

    try {
      const updateResponse = await axios.put(`${API_BASE_URL}/seller/products/${product.id}`, updateData, {
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}` 
        }
      });
      console.log('✅ Обновление без файла успешно');
      console.log('Ответ:', updateResponse.data);
    } catch (error) {
      console.log('❌ Ошибка обновления без файла:', error.response?.data || error.message);
    }

    // 6. Тест с файлом
    console.log('\n5. Тест обновления с файлом...');
    const formData = new FormData();
    formData.append('title', `${product.title} (с файлом)`);
    formData.append('description', 'Тестовое описание с файлом');
    formData.append('price_per_day', 1000);
    formData.append('category_id', product.category_id || '550e8400-e29b-41d4-a716-446655440000');
    formData.append('pickup_address', 'Москва, ул. Тестовая, 1');
    formData.append('deposit_amount', 5000);
    formData.append('min_rental_days', 1);
    formData.append('images', fs.createReadStream(testFile));

    try {
      const fileUpdateResponse = await axios.put(`${API_BASE_URL}/seller/products/${product.id}`, formData, {
        headers: {
          ...formData.getHeaders(),
          Authorization: `Bearer ${authToken}`
        }
      });
      console.log('✅ Обновление с файлом успешно');
      console.log('Ответ:', fileUpdateResponse.data);
    } catch (error) {
      console.log('❌ Ошибка обновления с файлом:');
      console.log('Статус:', error.response?.status);
      console.log('Данные:', error.response?.data);
      console.log('Сообщение:', error.message);
    }

    // Очистка
    fs.unlinkSync(testFile);

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testSimpleUpload(); 