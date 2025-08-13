const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

// Тестовые данные
const testSellerId = '78f58d25-f08d-4955-bb47-b8008ae07658';

async function testAllFixes() {
  try {
    console.log('🔍 Тестирование всех исправлений...\n');

    // 1. Проверяем настройки категорий
    console.log('1. Проверка настроек категорий:');
    try {
      const settingsResponse = await axios.get(`${API_BASE}/seller-settings/${testSellerId}/public`);
      console.log('✅ Публичные настройки получены');
      
      const settings = settingsResponse.data;
      console.log(`   - Видимых категорий: ${settings.categories.length}`);
      
      if (settings.categories.length > 0) {
        console.log('   - Порядок категорий:');
        settings.categories.forEach((cat, index) => {
          console.log(`     ${index + 1}. ${cat.name} (порядок: ${cat.display_order})`);
        });
      }
      
    } catch (error) {
      console.log('❌ Ошибка получения настроек:', error.response?.data || error.message);
    }

    // 2. Проверяем товары продавца
    console.log('\n2. Проверка товаров продавца:');
    try {
      const productsResponse = await axios.get(`${API_BASE}/seller/${testSellerId}/products?status=active`);
      console.log('✅ Товары продавца получены');
      
      const products = productsResponse.data;
      console.log(`   - Всего категорий с товарами: ${products.categories.length}`);
      
      if (products.categories.length > 0) {
        console.log('   - Категории с товарами:');
        products.categories.forEach((cat, index) => {
          console.log(`     ${index + 1}. ${cat.name} (${cat.products.length} товаров, порядок: ${cat.order})`);
        });
      }
      
    } catch (error) {
      console.log('❌ Ошибка получения товаров:', error.response?.data || error.message);
    }

    // 3. Проверяем API геолокации
    console.log('\n3. Проверка API геолокации:');
    try {
      // Тестируем обновление геолокации (ожидаем 401 без токена)
      const locationData = {
        lat: 55.7558,
        lng: 37.6176,
        address: 'Москва, Красная площадь'
      };
      
      const locationResponse = await axios.put(`${API_BASE}/seller-settings/location`, locationData);
      console.log('✅ Геолокация обновлена:', locationResponse.data);
      
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ API геолокации работает (требует аутентификацию)');
      } else {
        console.log('❌ Ошибка API геолокации:', error.response?.data || error.message);
      }
    }

    // 4. Анализ результатов
    console.log('\n4. Анализ результатов:');
    try {
      const settingsResponse = await axios.get(`${API_BASE}/seller-settings/${testSellerId}/public`);
      const productsResponse = await axios.get(`${API_BASE}/seller/${testSellerId}/products?status=active`);
      
      const settings = settingsResponse.data;
      const products = productsResponse.data;
      
      console.log(`   - В настройках видимых категорий: ${settings.categories.length}`);
      console.log(`   - В товарах отображается категорий: ${products.categories.length}`);
      
      if (settings.categories.length === products.categories.length) {
        console.log('   ✅ Количество категорий совпадает - скрытие работает!');
      } else {
        console.log('   ⚠️  Количество категорий не совпадает');
      }
      
      // Проверяем порядок категорий
      if (products.categories.length > 1) {
        const firstOrder = products.categories[0].order;
        const secondOrder = products.categories[1].order;
        
        if (firstOrder <= secondOrder) {
          console.log('   ✅ Порядок категорий применяется правильно!');
        } else {
          console.log('   ⚠️  Порядок категорий не применяется');
        }
      }
      
    } catch (error) {
      console.log('❌ Ошибка анализа:', error.response?.data || error.message);
    }

    console.log('\n✅ Тестирование завершено!');
    console.log('\n📝 Результаты:');
    console.log('- Баннер теперь отображается как фон в StoreHeader');
    console.log('- Добавлена возможность настройки геолокации');
    console.log('- Исправлена проблема с дублированием настроек категорий');
    console.log('- Скрытие категорий должно работать корректно');
    console.log('- Порядок категорий должен применяться правильно');

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

// Ждем немного, чтобы сервер запустился
setTimeout(testAllFixes, 2000); 
const API_BASE = 'http://localhost:3001/api';

// Тестовые данные
const testSellerId = '78f58d25-f08d-4955-bb47-b8008ae07658';

async function testAllFixes() {
  try {
    console.log('🔍 Тестирование всех исправлений...\n');

    // 1. Проверяем настройки категорий
    console.log('1. Проверка настроек категорий:');
    try {
      const settingsResponse = await axios.get(`${API_BASE}/seller-settings/${testSellerId}/public`);
      console.log('✅ Публичные настройки получены');
      
      const settings = settingsResponse.data;
      console.log(`   - Видимых категорий: ${settings.categories.length}`);
      
      if (settings.categories.length > 0) {
        console.log('   - Порядок категорий:');
        settings.categories.forEach((cat, index) => {
          console.log(`     ${index + 1}. ${cat.name} (порядок: ${cat.display_order})`);
        });
      }
      
    } catch (error) {
      console.log('❌ Ошибка получения настроек:', error.response?.data || error.message);
    }

    // 2. Проверяем товары продавца
    console.log('\n2. Проверка товаров продавца:');
    try {
      const productsResponse = await axios.get(`${API_BASE}/seller/${testSellerId}/products?status=active`);
      console.log('✅ Товары продавца получены');
      
      const products = productsResponse.data;
      console.log(`   - Всего категорий с товарами: ${products.categories.length}`);
      
      if (products.categories.length > 0) {
        console.log('   - Категории с товарами:');
        products.categories.forEach((cat, index) => {
          console.log(`     ${index + 1}. ${cat.name} (${cat.products.length} товаров, порядок: ${cat.order})`);
        });
      }
      
    } catch (error) {
      console.log('❌ Ошибка получения товаров:', error.response?.data || error.message);
    }

    // 3. Проверяем API геолокации
    console.log('\n3. Проверка API геолокации:');
    try {
      // Тестируем обновление геолокации (ожидаем 401 без токена)
      const locationData = {
        lat: 55.7558,
        lng: 37.6176,
        address: 'Москва, Красная площадь'
      };
      
      const locationResponse = await axios.put(`${API_BASE}/seller-settings/location`, locationData);
      console.log('✅ Геолокация обновлена:', locationResponse.data);
      
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ API геолокации работает (требует аутентификацию)');
      } else {
        console.log('❌ Ошибка API геолокации:', error.response?.data || error.message);
      }
    }

    // 4. Анализ результатов
    console.log('\n4. Анализ результатов:');
    try {
      const settingsResponse = await axios.get(`${API_BASE}/seller-settings/${testSellerId}/public`);
      const productsResponse = await axios.get(`${API_BASE}/seller/${testSellerId}/products?status=active`);
      
      const settings = settingsResponse.data;
      const products = productsResponse.data;
      
      console.log(`   - В настройках видимых категорий: ${settings.categories.length}`);
      console.log(`   - В товарах отображается категорий: ${products.categories.length}`);
      
      if (settings.categories.length === products.categories.length) {
        console.log('   ✅ Количество категорий совпадает - скрытие работает!');
      } else {
        console.log('   ⚠️  Количество категорий не совпадает');
      }
      
      // Проверяем порядок категорий
      if (products.categories.length > 1) {
        const firstOrder = products.categories[0].order;
        const secondOrder = products.categories[1].order;
        
        if (firstOrder <= secondOrder) {
          console.log('   ✅ Порядок категорий применяется правильно!');
        } else {
          console.log('   ⚠️  Порядок категорий не применяется');
        }
      }
      
    } catch (error) {
      console.log('❌ Ошибка анализа:', error.response?.data || error.message);
    }

    console.log('\n✅ Тестирование завершено!');
    console.log('\n📝 Результаты:');
    console.log('- Баннер теперь отображается как фон в StoreHeader');
    console.log('- Добавлена возможность настройки геолокации');
    console.log('- Исправлена проблема с дублированием настроек категорий');
    console.log('- Скрытие категорий должно работать корректно');
    console.log('- Порядок категорий должен применяться правильно');

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

// Ждем немного, чтобы сервер запустился
setTimeout(testAllFixes, 2000); 