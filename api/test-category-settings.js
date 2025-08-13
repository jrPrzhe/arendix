const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

// Тестовые данные
const testSellerId = '78f58d25-f08d-4955-bb47-b8008ae07658';

async function testCategorySettings() {
  try {
    console.log('🔍 Тестирование настроек категорий...\n');

    // 1. Проверяем текущие настройки категорий
    console.log('1. Проверка текущих настроек категорий:');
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

    // 2. Проверяем товары продавца с учетом настроек
    console.log('\n2. Проверка товаров продавца:');
    try {
      const productsResponse = await axios.get(`${API_BASE}/seller/${testSellerId}/products`);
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

    // 3. Проверяем разницу между настройками и отображением
    console.log('\n3. Анализ различий:');
    try {
      const settingsResponse = await axios.get(`${API_BASE}/seller-settings/${testSellerId}/public`);
      const productsResponse = await axios.get(`${API_BASE}/seller/${testSellerId}/products`);
      
      const settings = settingsResponse.data;
      const products = productsResponse.data;
      
      console.log(`   - В настройках видимых категорий: ${settings.categories.length}`);
      console.log(`   - В товарах отображается категорий: ${products.categories.length}`);
      
      if (settings.categories.length !== products.categories.length) {
        console.log('   ⚠️  Количество категорий не совпадает!');
        console.log('   Возможные причины:');
        console.log('   - Категории скрыты, но товары все еще отображаются');
        console.log('   - Порядок категорий не применяется');
      } else {
        console.log('   ✅ Количество категорий совпадает');
      }
      
    } catch (error) {
      console.log('❌ Ошибка анализа:', error.response?.data || error.message);
    }

    console.log('\n✅ Тестирование завершено!');
    console.log('\n📝 Рекомендации:');
    console.log('- Проверьте, что настройки сохраняются в базе данных');
    console.log('- Убедитесь, что drag-and-drop работает корректно');
    console.log('- Проверьте, что скрытые категории не отображаются в товарах');

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

// Ждем немного, чтобы сервер запустился
setTimeout(testCategorySettings, 2000); 