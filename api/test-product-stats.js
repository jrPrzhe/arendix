const fetch = require('node-fetch');

async function testProductStats() {
  try {
    console.log('🧪 Тестируем получение статистики просмотров товара...');
    
    // Сначала получаем список товаров
    const productsResponse = await fetch('http://localhost:3001/api/products?limit=1');
    
    if (!productsResponse.ok) {
      console.log('❌ Не удалось получить список товаров');
      return;
    }
    
    const productsData = await productsResponse.json();
    
    if (!productsData.success || productsData.products.length === 0) {
      console.log('❌ Нет доступных товаров для тестирования');
      return;
    }
    
    const product = productsData.products[0];
    console.log(`✅ Найден товар: ${product.title} (ID: ${product.id})`);
    
    // Тестируем получение статистики просмотров
    console.log('\n📊 Тестируем получение статистики просмотров...');
    const statsResponse = await fetch(`http://localhost:3001/api/views/products/${product.id}/views/stats`);
    
    console.log(`Статус ответа: ${statsResponse.status}`);
    console.log(`Заголовки:`, Object.fromEntries(statsResponse.headers.entries()));
    
    if (statsResponse.ok) {
      const statsData = await statsResponse.json();
      console.log('✅ Статистика получена:', statsData);
    } else {
      console.log('❌ Ошибка получения статистики');
      const errorText = await statsResponse.text();
      console.log('Текст ошибки:', errorText);
    }
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

testProductStats();
