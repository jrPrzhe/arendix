const fetch = require('node-fetch');

async function testAddView() {
  try {
    console.log('🧪 Тестируем добавление просмотра товара...');
    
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
    
    // Тестируем добавление просмотра
    console.log('\n📊 Тестируем добавление просмотра...');
    const addViewResponse = await fetch(`http://localhost:3001/api/views/products/${product.id}/view`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({})
    });
    
    console.log(`Статус ответа: ${addViewResponse.status}`);
    
    if (addViewResponse.ok) {
      const addViewData = await addViewResponse.json();
      console.log('✅ Просмотр добавлен:', addViewData);
      
      // Теперь проверяем статистику
      console.log('\n📊 Проверяем обновленную статистику...');
      const statsResponse = await fetch(`http://localhost:3001/api/views/products/${product.id}/views/stats`);
      
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        console.log('✅ Обновленная статистика:', statsData);
      }
    } else {
      console.log('❌ Ошибка добавления просмотра');
      const errorText = await addViewResponse.text();
      console.log('Текст ошибки:', errorText);
    }
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

testAddView();
