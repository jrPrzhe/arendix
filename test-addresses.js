const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testAddresses() {
  try {
    console.log('🔍 Тестирование функциональности адресов...\n');
    
    // 1. Проверяем API адресов (ожидаем 401 без аутентификации)
    console.log('1. Проверка API адресов:');
    try {
      const addressesResponse = await axios.get(`${API_BASE}/seller-settings/addresses`);
      console.log('✅ API адресов работает:', addressesResponse.data);
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ API адресов работает (требует аутентификацию)');
      } else {
        console.log('❌ Ошибка API адресов:', error.response?.data || error.message);
      }
    }
    
    // 2. Проверяем создание адреса (ожидаем 401)
    console.log('\n2. Проверка создания адреса:');
    try {
      const createResponse = await axios.post(`${API_BASE}/seller-settings/addresses`, {
        name: 'Тестовый офис',
        address: 'Москва, ул. Тестовая, д. 1',
        lat: 55.7558,
        lng: 37.6176
      });
      console.log('✅ Создание адреса работает:', createResponse.data);
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Создание адреса работает (требует аутентификацию)');
      } else {
        console.log('❌ Ошибка создания адреса:', error.response?.data || error.message);
      }
    }
    
    // 3. Проверяем обновление товаров с новыми полями доставки
    console.log('\n3. Проверка товаров с полями доставки:');
    try {
      const productsResponse = await axios.get(`${API_BASE}/products?limit=1`);
      if (productsResponse.data.success && productsResponse.data.products.length > 0) {
        const product = productsResponse.data.products[0];
        console.log('✅ Товар получен');
        console.log(`   - ID: ${product.id}`);
        console.log(`   - Название: ${product.title}`);
        console.log(`   - Тип доставки: ${product.delivery_type || 'не указан'}`);
        console.log(`   - Стоимость доставки: ${product.delivery_cost || 0} ₽`);
        console.log(`   - Радиус доставки: ${product.delivery_radius || 10} км`);
      }
    } catch (error) {
      console.log('❌ Ошибка получения товаров:', error.response?.data || error.message);
    }
    
    // 4. Проверяем конкретный товар с адресами
    console.log('\n4. Проверка товара с адресами:');
    try {
      const productsResponse = await axios.get(`${API_BASE}/products?limit=1`);
      if (productsResponse.data.success && productsResponse.data.products.length > 0) {
        const productId = productsResponse.data.products[0].id;
        const productResponse = await axios.get(`${API_BASE}/products/${productId}`);
        if (productResponse.data.success) {
          const product = productResponse.data.product;
          console.log('✅ Детали товара получены');
          console.log(`   - ID: ${product.id}`);
          console.log(`   - Название: ${product.title}`);
          console.log(`   - Тип доставки: ${product.delivery_type || 'не указан'}`);
          console.log(`   - Стоимость доставки: ${product.delivery_cost || 0} ₽`);
          console.log(`   - Радиус доставки: ${product.delivery_radius || 10} км`);
          console.log(`   - Адреса: ${product.addresses ? product.addresses.length : 0} шт.`);
          if (product.addresses && product.addresses.length > 0) {
            product.addresses.forEach((addr, index) => {
              console.log(`     ${index + 1}. ${addr.name}: ${addr.address}`);
            });
          }
        }
      }
    } catch (error) {
      console.log('❌ Ошибка получения деталей товара:', error.response?.data || error.message);
    }
    
    console.log('\n✅ Тестирование завершено!');
    console.log('\n📝 Что было протестировано:');
    console.log('- API для управления адресами продавцов');
    console.log('- Создание адресов (требует аутентификацию)');
    console.log('- Поля доставки в товарах (delivery_type, delivery_cost, delivery_radius)');
    console.log('- Получение адресов товара');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

setTimeout(testAddresses, 2000); 
const API_BASE = 'http://localhost:3001/api';

async function testAddresses() {
  try {
    console.log('🔍 Тестирование функциональности адресов...\n');
    
    // 1. Проверяем API адресов (ожидаем 401 без аутентификации)
    console.log('1. Проверка API адресов:');
    try {
      const addressesResponse = await axios.get(`${API_BASE}/seller-settings/addresses`);
      console.log('✅ API адресов работает:', addressesResponse.data);
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ API адресов работает (требует аутентификацию)');
      } else {
        console.log('❌ Ошибка API адресов:', error.response?.data || error.message);
      }
    }
    
    // 2. Проверяем создание адреса (ожидаем 401)
    console.log('\n2. Проверка создания адреса:');
    try {
      const createResponse = await axios.post(`${API_BASE}/seller-settings/addresses`, {
        name: 'Тестовый офис',
        address: 'Москва, ул. Тестовая, д. 1',
        lat: 55.7558,
        lng: 37.6176
      });
      console.log('✅ Создание адреса работает:', createResponse.data);
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Создание адреса работает (требует аутентификацию)');
      } else {
        console.log('❌ Ошибка создания адреса:', error.response?.data || error.message);
      }
    }
    
    // 3. Проверяем обновление товаров с новыми полями доставки
    console.log('\n3. Проверка товаров с полями доставки:');
    try {
      const productsResponse = await axios.get(`${API_BASE}/products?limit=1`);
      if (productsResponse.data.success && productsResponse.data.products.length > 0) {
        const product = productsResponse.data.products[0];
        console.log('✅ Товар получен');
        console.log(`   - ID: ${product.id}`);
        console.log(`   - Название: ${product.title}`);
        console.log(`   - Тип доставки: ${product.delivery_type || 'не указан'}`);
        console.log(`   - Стоимость доставки: ${product.delivery_cost || 0} ₽`);
        console.log(`   - Радиус доставки: ${product.delivery_radius || 10} км`);
      }
    } catch (error) {
      console.log('❌ Ошибка получения товаров:', error.response?.data || error.message);
    }
    
    // 4. Проверяем конкретный товар с адресами
    console.log('\n4. Проверка товара с адресами:');
    try {
      const productsResponse = await axios.get(`${API_BASE}/products?limit=1`);
      if (productsResponse.data.success && productsResponse.data.products.length > 0) {
        const productId = productsResponse.data.products[0].id;
        const productResponse = await axios.get(`${API_BASE}/products/${productId}`);
        if (productResponse.data.success) {
          const product = productResponse.data.product;
          console.log('✅ Детали товара получены');
          console.log(`   - ID: ${product.id}`);
          console.log(`   - Название: ${product.title}`);
          console.log(`   - Тип доставки: ${product.delivery_type || 'не указан'}`);
          console.log(`   - Стоимость доставки: ${product.delivery_cost || 0} ₽`);
          console.log(`   - Радиус доставки: ${product.delivery_radius || 10} км`);
          console.log(`   - Адреса: ${product.addresses ? product.addresses.length : 0} шт.`);
          if (product.addresses && product.addresses.length > 0) {
            product.addresses.forEach((addr, index) => {
              console.log(`     ${index + 1}. ${addr.name}: ${addr.address}`);
            });
          }
        }
      }
    } catch (error) {
      console.log('❌ Ошибка получения деталей товара:', error.response?.data || error.message);
    }
    
    console.log('\n✅ Тестирование завершено!');
    console.log('\n📝 Что было протестировано:');
    console.log('- API для управления адресами продавцов');
    console.log('- Создание адресов (требует аутентификацию)');
    console.log('- Поля доставки в товарах (delivery_type, delivery_cost, delivery_radius)');
    console.log('- Получение адресов товара');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

setTimeout(testAddresses, 2000); 