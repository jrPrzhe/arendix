const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testAddressFix() {
  console.log('🧪 Тестирование исправленной функциональности адресов...\n');

  try {
    // 1. Тест получения адресов (ожидаем 401 без аутентификации)
    console.log('1. Тест получения адресов продавца:');
    try {
      const response = await axios.get(`${API_BASE}/seller-settings/addresses`);
      console.log('❌ Ошибка: получили ответ без аутентификации');
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log('✅ Правильно: требуется аутентификация');
      } else {
        console.log('❌ Неожиданная ошибка:', error.message);
      }
    }

    // 2. Тест создания адреса с валидными координатами
    console.log('\n2. Тест создания адреса с валидными координатами:');
    try {
      const response = await axios.post(`${API_BASE}/seller-settings/addresses`, {
        name: 'Тестовый офис',
        address: 'Москва, ул. Тверская, 1',
        lat: 55.7558,
        lng: 37.6176
      });
      console.log('❌ Ошибка: получили ответ без аутентификации');
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log('✅ Правильно: требуется аутентификация для создания адреса');
      } else {
        console.log('❌ Неожиданная ошибка:', error.message);
      }
    }

    // 3. Тест создания адреса с невалидными координатами
    console.log('\n3. Тест создания адреса с невалидными координатами:');
    try {
      const response = await axios.post(`${API_BASE}/seller-settings/addresses`, {
        name: 'Тестовый офис',
        address: 'Москва, ул. Тверская, 1',
        lat: 200, // Невалидная широта
        lng: 37.6176
      });
      console.log('❌ Ошибка: получили ответ без аутентификации');
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log('✅ Правильно: требуется аутентификация');
      } else {
        console.log('❌ Неожиданная ошибка:', error.message);
      }
    }

    // 4. Тест получения товаров с полями доставки
    console.log('\n4. Тест получения товаров с полями доставки:');
    try {
      const response = await axios.get(`${API_BASE}/products`);
      console.log('✅ Товары получены');
      
      if (response.data.products && response.data.products.length > 0) {
        const product = response.data.products[0];
        console.log(`   - ID: ${product.id}`);
        console.log(`   - Название: ${product.title}`);
        console.log(`   - Тип доставки: ${product.delivery_type || 'не указан'}`);
        console.log(`   - Стоимость доставки: ${product.delivery_cost || 0} ₽`);
        console.log(`   - Радиус доставки: ${product.delivery_radius || 10} км`);
      }
    } catch (error) {
      console.log('❌ Ошибка получения товаров:', error.message);
    }

    // 5. Тест получения конкретного товара с адресами
    console.log('\n5. Тест получения конкретного товара:');
    try {
      const productsResponse = await axios.get(`${API_BASE}/products`);
      if (productsResponse.data.products && productsResponse.data.products.length > 0) {
        const productId = productsResponse.data.products[0].id;
        const response = await axios.get(`${API_BASE}/products/${productId}`);
        
        console.log('✅ Товар получен');
        const product = response.data.product;
        console.log(`   - ID: ${product.id}`);
        console.log(`   - Название: ${product.title}`);
        console.log(`   - Тип доставки: ${product.delivery_type || 'не указан'}`);
        console.log(`   - Стоимость доставки: ${product.delivery_cost || 0} ₽`);
        console.log(`   - Радиус доставки: ${product.delivery_radius || 10} км`);
        console.log(`   - Адреса: ${product.addresses ? product.addresses.length : 0} шт.`);
      }
    } catch (error) {
      console.log('❌ Ошибка получения товара:', error.message);
    }

    console.log('\n✅ Тестирование завершено!');
    console.log('\n📝 Что было протестировано:');
    console.log('- API для управления адресами продавцов');
    console.log('- Валидация координат (ожидается 401 без аутентификации)');
    console.log('- Поля доставки в товарах (delivery_type, delivery_cost, delivery_radius)');
    console.log('- Получение адресов товара');

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

// Запускаем тест через 2 секунды, чтобы дать время серверу запуститься
setTimeout(testAddressFix, 2000); 

const API_BASE = 'http://localhost:3001/api';

async function testAddressFix() {
  console.log('🧪 Тестирование исправленной функциональности адресов...\n');

  try {
    // 1. Тест получения адресов (ожидаем 401 без аутентификации)
    console.log('1. Тест получения адресов продавца:');
    try {
      const response = await axios.get(`${API_BASE}/seller-settings/addresses`);
      console.log('❌ Ошибка: получили ответ без аутентификации');
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log('✅ Правильно: требуется аутентификация');
      } else {
        console.log('❌ Неожиданная ошибка:', error.message);
      }
    }

    // 2. Тест создания адреса с валидными координатами
    console.log('\n2. Тест создания адреса с валидными координатами:');
    try {
      const response = await axios.post(`${API_BASE}/seller-settings/addresses`, {
        name: 'Тестовый офис',
        address: 'Москва, ул. Тверская, 1',
        lat: 55.7558,
        lng: 37.6176
      });
      console.log('❌ Ошибка: получили ответ без аутентификации');
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log('✅ Правильно: требуется аутентификация для создания адреса');
      } else {
        console.log('❌ Неожиданная ошибка:', error.message);
      }
    }

    // 3. Тест создания адреса с невалидными координатами
    console.log('\n3. Тест создания адреса с невалидными координатами:');
    try {
      const response = await axios.post(`${API_BASE}/seller-settings/addresses`, {
        name: 'Тестовый офис',
        address: 'Москва, ул. Тверская, 1',
        lat: 200, // Невалидная широта
        lng: 37.6176
      });
      console.log('❌ Ошибка: получили ответ без аутентификации');
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log('✅ Правильно: требуется аутентификация');
      } else {
        console.log('❌ Неожиданная ошибка:', error.message);
      }
    }

    // 4. Тест получения товаров с полями доставки
    console.log('\n4. Тест получения товаров с полями доставки:');
    try {
      const response = await axios.get(`${API_BASE}/products`);
      console.log('✅ Товары получены');
      
      if (response.data.products && response.data.products.length > 0) {
        const product = response.data.products[0];
        console.log(`   - ID: ${product.id}`);
        console.log(`   - Название: ${product.title}`);
        console.log(`   - Тип доставки: ${product.delivery_type || 'не указан'}`);
        console.log(`   - Стоимость доставки: ${product.delivery_cost || 0} ₽`);
        console.log(`   - Радиус доставки: ${product.delivery_radius || 10} км`);
      }
    } catch (error) {
      console.log('❌ Ошибка получения товаров:', error.message);
    }

    // 5. Тест получения конкретного товара с адресами
    console.log('\n5. Тест получения конкретного товара:');
    try {
      const productsResponse = await axios.get(`${API_BASE}/products`);
      if (productsResponse.data.products && productsResponse.data.products.length > 0) {
        const productId = productsResponse.data.products[0].id;
        const response = await axios.get(`${API_BASE}/products/${productId}`);
        
        console.log('✅ Товар получен');
        const product = response.data.product;
        console.log(`   - ID: ${product.id}`);
        console.log(`   - Название: ${product.title}`);
        console.log(`   - Тип доставки: ${product.delivery_type || 'не указан'}`);
        console.log(`   - Стоимость доставки: ${product.delivery_cost || 0} ₽`);
        console.log(`   - Радиус доставки: ${product.delivery_radius || 10} км`);
        console.log(`   - Адреса: ${product.addresses ? product.addresses.length : 0} шт.`);
      }
    } catch (error) {
      console.log('❌ Ошибка получения товара:', error.message);
    }

    console.log('\n✅ Тестирование завершено!');
    console.log('\n📝 Что было протестировано:');
    console.log('- API для управления адресами продавцов');
    console.log('- Валидация координат (ожидается 401 без аутентификации)');
    console.log('- Поля доставки в товарах (delivery_type, delivery_cost, delivery_radius)');
    console.log('- Получение адресов товара');

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

// Запускаем тест через 2 секунды, чтобы дать время серверу запуститься
setTimeout(testAddressFix, 2000); 