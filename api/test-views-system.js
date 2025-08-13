const fetch = require('node-fetch');

// Конфигурация тестирования
const BASE_URL = 'http://localhost:3001';
const TEST_PRODUCT_ID = '550e8400-e29b-41d4-a716-446655440000'; // Замените на реальный ID
const TEST_SELLER_ID = '550e8400-e29b-41d4-a716-446655440001'; // Замените на реальный ID

// Функция для тестирования API
async function testAPI(endpoint, method = 'GET', body = null) {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await response.json();

    return {
      status: response.status,
      data,
      success: response.ok
    };
  } catch (error) {
    return {
      status: 0,
      data: { error: error.message },
      success: false
    };
  }
}

// Тестирование системы просмотров
async function testViewsSystem() {
  console.log('🧪 Начинаем тестирование системы просмотров...\n');

  // 1. Тест проверки системы защиты
  console.log('1️⃣ Тестируем проверку системы защиты...');
  const protectionTest = await testAPI('/api/views/test/protection');
  console.log(`   Статус: ${protectionTest.status}`);
  console.log(`   Результат: ${protectionTest.success ? '✅' : '❌'}`);
  if (protectionTest.success) {
    console.log(`   Сообщение: ${protectionTest.data.message}`);
  }
  console.log('');

  // 2. Тест добавления просмотра товара
  console.log('2️⃣ Тестируем добавление просмотра товара...');
  const productViewTest = await testAPI(`/api/views/products/${TEST_PRODUCT_ID}/view`, 'POST');
  console.log(`   Статус: ${productViewTest.status}`);
  console.log(`   Результат: ${productViewTest.success ? '✅' : '❌'}`);
  if (productViewTest.success) {
    console.log(`   Просмотр добавлен: ${productViewTest.data.message}`);
    console.log(`   Статистика: ${JSON.stringify(productViewTest.data.stats)}`);
  } else {
    console.log(`   Ошибка: ${productViewTest.data.error}`);
  }
  console.log('');

  // 3. Тест получения статистики товара
  console.log('3️⃣ Тестируем получение статистики товара...');
  const productStatsTest = await testAPI(`/api/views/products/${TEST_PRODUCT_ID}/views/stats`);
  console.log(`   Статус: ${productStatsTest.status}`);
  console.log(`   Результат: ${productStatsTest.success ? '✅' : '❌'}`);
  if (productStatsTest.success) {
    console.log(`   Статистика: ${JSON.stringify(productStatsTest.data.stats)}`);
  } else {
    console.log(`   Ошибка: ${productStatsTest.data.error}`);
  }
  console.log('');

  // 4. Тест добавления просмотра магазина
  console.log('4️⃣ Тестируем добавление просмотра магазина...');
  const sellerViewTest = await testAPI(`/api/views/sellers/${TEST_SELLER_ID}/view`, 'POST');
  console.log(`   Статус: ${sellerViewTest.status}`);
  console.log(`   Результат: ${sellerViewTest.success ? '✅' : '❌'}`);
  if (sellerViewTest.success) {
    console.log(`   Просмотр добавлен: ${sellerViewTest.data.message}`);
    console.log(`   Статистика: ${JSON.stringify(sellerViewTest.data.stats)}`);
  } else {
    console.log(`   Ошибка: ${sellerViewTest.data.error}`);
  }
  console.log('');

  // 5. Тест получения статистики магазина
  console.log('5️⃣ Тестируем получение статистики магазина...');
  const sellerStatsTest = await testAPI(`/api/views/sellers/${TEST_SELLER_ID}/views/stats`);
  console.log(`   Статус: ${sellerStatsTest.status}`);
  console.log(`   Результат: ${sellerStatsTest.success ? '✅' : '❌'}`);
  if (sellerStatsTest.success) {
    console.log(`   Статистика: ${JSON.stringify(sellerStatsTest.data.stats)}`);
  } else {
    console.log(`   Ошибка: ${sellerStatsTest.data.error}`);
  }
  console.log('');

  // 6. Тест получения топ товаров
  console.log('6️⃣ Тестируем получение топ товаров...');
  const topProductsTest = await testAPI('/api/views/top/products?period=month&limit=5');
  console.log(`   Статус: ${topProductsTest.status}`);
  console.log(`   Результат: ${topProductsTest.success ? '✅' : '❌'}`);
  if (topProductsTest.success) {
    console.log(`   Найдено товаров: ${topProductsTest.data.products.length}`);
    console.log(`   Период: ${topProductsTest.data.period}`);
  } else {
    console.log(`   Ошибка: ${topProductsTest.data.error}`);
  }
  console.log('');

  // 7. Тест получения топ магазинов
  console.log('7️⃣ Тестируем получение топ магазинов...');
  const topSellersTest = await testAPI('/api/views/top/sellers?period=month&limit=5');
  console.log(`   Статус: ${topSellersTest.status}`);
  console.log(`   Результат: ${topSellersTest.success ? '✅' : '❌'}`);
  if (topSellersTest.success) {
    console.log(`   Найдено магазинов: ${topSellersTest.data.sellers.length}`);
    console.log(`   Период: ${topSellersTest.data.period}`);
  } else {
    console.log(`   Ошибка: ${topSellersTest.data.error}`);
  }
  console.log('');

  // 8. Тест симуляции просмотра (только в development)
  console.log('8️⃣ Тестируем симуляцию просмотра...');
  const simulateViewTest = await testAPI('/api/views/test/simulate-view', 'POST', {
    type: 'product',
    id: TEST_PRODUCT_ID,
    ip: '127.0.0.1'
  });
  console.log(`   Статус: ${simulateViewTest.status}`);
  console.log(`   Результат: ${simulateViewTest.success ? '✅' : '❌'}`);
  if (simulateViewTest.success) {
    console.log(`   Сообщение: ${simulateViewTest.data.message}`);
    console.log(`   Тип: ${simulateViewTest.data.type}`);
    console.log(`   ID: ${simulateViewTest.data.id}`);
  } else {
    console.log(`   Ошибка: ${simulateViewTest.data.error}`);
  }
  console.log('');

  // 9. Тест превышения лимитов (симуляция накрутки)
  console.log('9️⃣ Тестируем защиту от накрутки...');
  console.log('   Отправляем множественные запросы для проверки лимитов...');
  
  const requests = [];
  for (let i = 0; i < 25; i++) {
    requests.push(testAPI(`/api/views/products/${TEST_PRODUCT_ID}/view`, 'POST'));
  }
  
  const results = await Promise.all(requests);
  const successful = results.filter(r => r.success).length;
  const blocked = results.filter(r => r.status === 429).length;
  
  console.log(`   Успешных запросов: ${successful}`);
  console.log(`   Заблокированных запросов: ${blocked}`);
  console.log(`   Защита работает: ${blocked > 0 ? '✅' : '❌'}`);
  console.log('');

  // 10. Тест статистики
  console.log('🔟 Тестируем общую статистику...');
  const overviewTest = await testAPI('/api/views/stats/overview');
  console.log(`   Статус: ${overviewTest.status}`);
  console.log(`   Результат: ${overviewTest.success ? '✅' : '❌'}`);
  if (overviewTest.success) {
    console.log(`   Сообщение: ${overviewTest.data.message}`);
    console.log(`   Доступные endpoints: ${Object.keys(overviewTest.data.endpoints).length}`);
  } else {
    console.log(`   Ошибка: ${overviewTest.data.error}`);
  }
  console.log('');

  console.log('🎉 Тестирование завершено!');
  
  // Сводка результатов
  const totalTests = 10;
  const passedTests = [
    protectionTest, productViewTest, productStatsTest, sellerViewTest, 
    sellerStatsTest, topProductsTest, topSellersTest, simulateViewTest, 
    overviewTest
  ].filter(test => test.success).length;
  
  console.log(`\n📊 Результаты тестирования:`);
  console.log(`   Всего тестов: ${totalTests}`);
  console.log(`   Успешно: ${passedTests}`);
  console.log(`   Провалено: ${totalTests - passedTests}`);
  console.log(`   Успешность: ${Math.round((passedTests / totalTests) * 100)}%`);
}

// Запуск тестирования
testViewsSystem()
  .then(() => {
    console.log('\n✅ Тестирование завершено успешно');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Ошибка при тестировании:', error);
    process.exit(1);
  });
