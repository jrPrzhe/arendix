const fetch = require('node-fetch');

// Тестируем API просмотров
async function testViewsAPI() {
  try {
    console.log('🧪 Тестируем API просмотров...');
    
    // Сначала получаем список товаров
    const productsResponse = await fetch('http://localhost:3000/api/products?limit=1');
    const productsData = await productsResponse.json();
    
    if (!productsData.success || productsData.products.length === 0) {
      console.log('❌ Нет доступных товаров для тестирования');
      return;
    }
    
    const product = productsData.products[0];
    console.log(`✅ Найден товар: ${product.title} (ID: ${product.id})`);
    
    // Тестируем получение статистики просмотров
    console.log('\n📊 Тестируем получение статистики просмотров...');
    const statsResponse = await fetch(`http://localhost:3000/api/views/products/${product.id}/views/stats`);
    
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

testViewsAPI();
