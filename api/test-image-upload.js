const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_BASE_URL = 'http://localhost:3001/api';

// Test data
const testUser = {
  email: 'seller@arenda.com',
  password: 'seller123'
};

let authToken = '';

async function testImageUpload() {
  try {
    console.log('🧪 Тестирование загрузки изображений...\n');

    // 1. Авторизация
    console.log('1. Авторизация...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, testUser);
    if (loginResponse.data.message === 'Успешный вход') {
      authToken = loginResponse.data.token;
      console.log('✅ Авторизация успешна');
    } else {
      throw new Error('Ошибка авторизации');
    }

    // 2. Получение товаров продавца
    console.log('\n2. Получение товаров продавца...');
    const productsResponse = await axios.get(`${API_BASE_URL}/seller/products`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (!productsResponse.data.success || productsResponse.data.products.length === 0) {
      console.log('❌ Нет товаров для тестирования. Создайте товар сначала.');
      return;
    }

    const product = productsResponse.data.products[0];
    console.log(`✅ Найден товар: ${product.title} (ID: ${product.id})`);

    // 3. Создание тестового изображения (если нет файла)
    const testImagePath = path.join(__dirname, 'test-image.jpg');
    if (!fs.existsSync(testImagePath)) {
      console.log('\n3. Создание тестового изображения...');
      // Создаем простое тестовое изображение (1x1 пиксель JPEG)
      const testImageData = Buffer.from([
        0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01,
        0x01, 0x01, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00, 0xFF, 0xDB, 0x00, 0x43,
        0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08, 0x07, 0x07, 0x07, 0x09,
        0x09, 0x08, 0x0A, 0x0C, 0x14, 0x0D, 0x0C, 0x0B, 0x0B, 0x0C, 0x19, 0x12,
        0x13, 0x0F, 0x14, 0x1D, 0x1A, 0x1F, 0x1E, 0x1D, 0x1A, 0x1C, 0x1C, 0x20,
        0x24, 0x2E, 0x27, 0x20, 0x22, 0x2C, 0x23, 0x1C, 0x1C, 0x28, 0x37, 0x29,
        0x2C, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1F, 0x27, 0x39, 0x3D, 0x38, 0x32,
        0x3C, 0x2E, 0x33, 0x34, 0x32, 0xFF, 0xC0, 0x00, 0x11, 0x08, 0x00, 0x01,
        0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0x02, 0x11, 0x01, 0x03, 0x11, 0x01,
        0xFF, 0xC4, 0x00, 0x14, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x08, 0xFF, 0xC4,
        0x00, 0x14, 0x10, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xFF, 0xDA, 0x00, 0x0C,
        0x03, 0x01, 0x00, 0x02, 0x11, 0x03, 0x11, 0x00, 0x3F, 0x00, 0x8A, 0x00,
        0x07, 0xFF, 0xD9
      ]);
      fs.writeFileSync(testImagePath, testImageData);
      console.log('✅ Тестовое изображение создано');
    } else {
      console.log('✅ Тестовое изображение уже существует');
    }

    // 4. Тестирование обновления товара с изображением
    console.log('\n4. Тестирование обновления товара с изображением...');
    const formData = new FormData();
    formData.append('title', `${product.title} (обновлено)`);
    formData.append('description', product.description || 'Описание товара');
    formData.append('price_per_day', product.price_per_day || 1000);
    formData.append('category_id', product.category_id || '550e8400-e29b-41d4-a716-446655440000');
    formData.append('pickup_address', product.pickup_address || 'Москва, ул. Тестовая, 1');
    formData.append('deposit_amount', product.deposit_amount || 5000);
    formData.append('min_rental_days', product.min_rental_days || 1);
    
    // Добавляем изображение
    formData.append('images', fs.createReadStream(testImagePath));

    const updateResponse = await axios.put(`${API_BASE_URL}/seller/products/${product.id}`, formData, {
      headers: {
        ...formData.getHeaders(),
        Authorization: `Bearer ${authToken}`
      }
    });

    if (updateResponse.data.success) {
      console.log('✅ Товар успешно обновлен с изображением');
      console.log('📊 Ответ сервера:', JSON.stringify(updateResponse.data, null, 2));
    } else {
      console.log('❌ Ошибка обновления товара:', updateResponse.data.error);
    }

    // 5. Тестирование восстановления товара
    console.log('\n5. Тестирование восстановления товара...');
    
    // Сначала архивируем товар
    console.log('   Архивирование товара...');
    const archiveResponse = await axios.patch(`${API_BASE_URL}/seller/products/${product.id}/archive`, {}, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (archiveResponse.data.success) {
      console.log('✅ Товар успешно архивирован');
      
      // Теперь восстанавливаем
      console.log('   Восстановление товара...');
      const restoreResponse = await axios.patch(`${API_BASE_URL}/seller/products/${product.id}/restore`, {}, {
        headers: { Authorization: `Bearer ${authToken}` }
      });

      if (restoreResponse.data.success) {
        console.log('✅ Товар успешно восстановлен');
      } else {
        console.log('❌ Ошибка восстановления товара:', restoreResponse.data.error);
      }
    } else {
      console.log('❌ Ошибка архивирования товара:', archiveResponse.data.error);
    }

    console.log('\n🎉 Тестирование завершено!');

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.response?.data || error.message);
  }
}

// Запуск теста
testImageUpload(); 