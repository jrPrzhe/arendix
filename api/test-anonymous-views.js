const fetch = require('node-fetch');

async function testAnonymousViews() {
  try {
    console.log('🧪 Тестируем просмотры от неавторизованных пользователей...');
    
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
    
    // Проверяем текущую статистику
    console.log('\n📊 Текущая статистика просмотров:');
    const currentStatsResponse = await fetch(`http://localhost:3001/api/views/products/${product.id}/views/stats`);
    
    if (currentStatsResponse.ok) {
      const currentStats = await currentStatsResponse.json();
      console.log('   Статистика:', currentStats.stats);
    }
    
    // Симулируем просмотр от неавторизованного пользователя (без токена)
    console.log('\n👤 Симулируем просмотр от неавторизованного пользователя...');
    const addViewResponse = await fetch(`http://localhost:3001/api/views/products/${product.id}/view`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Anonymous Browser/1.0'
      },
      body: JSON.stringify({})
    });
    
    console.log(`Статус ответа: ${addViewResponse.status}`);
    
    if (addViewResponse.ok) {
      const addViewData = await addViewResponse.json();
      console.log('✅ Просмотр добавлен:', addViewData);
      
      // Проверяем обновленную статистику
      console.log('\n📊 Обновленная статистика просмотров:');
      const updatedStatsResponse = await fetch(`http://localhost:3001/api/views/products/${product.id}/views/stats`);
      
      if (updatedStatsResponse.ok) {
        const updatedStats = await updatedStatsResponse.json();
        console.log('   Статистика:', updatedStats.stats);
      }
    } else {
      console.log('❌ Ошибка добавления просмотра');
      const errorText = await addViewResponse.text();
      console.log('Текст ошибки:', errorText);
    }
    
    // Тестируем просмотр магазина
    console.log('\n🏪 Тестируем просмотр магазина...');
    const sellerId = product.seller_id;
    
    if (sellerId) {
      console.log(`   ID продавца: ${sellerId}`);
      
      const addSellerViewResponse = await fetch(`http://localhost:3001/api/views/sellers/${sellerId}/view`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Anonymous Browser/1.0'
        },
        body: JSON.stringify({})
      });
      
      console.log(`   Статус ответа: ${addSellerViewResponse.status}`);
      
      if (addSellerViewResponse.ok) {
        const sellerViewData = await addSellerViewResponse.json();
        console.log('   ✅ Просмотр магазина добавлен:', sellerViewData);
      } else {
        console.log('   ❌ Ошибка добавления просмотра магазина');
        const errorText = await addSellerViewResponse.text();
        console.log('   Текст ошибки:', errorText);
      }
    }
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

testAnonymousViews();
