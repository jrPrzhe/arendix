const fetch = require('node-fetch');

async function testSellerAPI() {
  try {
    console.log('🔍 Тестирование API продавцов...');
    
    // Тестируем получение списка продавцов
    const response = await fetch('http://localhost:3001/api/seller/list');
    const data = await response.json();
    
    if (data.success) {
      console.log(`✅ Успешно получено продавцов: ${data.sellers.length}`);
      
      // Проверяем первого продавца
      if (data.sellers.length > 0) {
        const seller = data.sellers[0];
        console.log(`\n👤 Первый продавец: ${seller.first_name} ${seller.last_name}`);
        console.log(`   - ID: ${seller.id}`);
        console.log(`   - Активных товаров: ${seller.active_products}`);
        console.log(`   - Всего товаров: ${seller.total_products}`);
        console.log(`   - Рейтинг: ${seller.rating}`);
        
        if (seller.products && seller.products.length > 0) {
          console.log(`   - Категории товаров:`);
          seller.products.forEach(product => {
            console.log(`     - ${product.category_name} (ID: ${product.category_id})`);
          });
        } else {
          console.log(`   - Категории товаров: Нет активных товаров`);
        }
      }
      
      // Проверяем статистику по категориям
      const categoriesStats = {};
      data.sellers.forEach(seller => {
        if (seller.products) {
          seller.products.forEach(product => {
            if (!categoriesStats[product.category_name]) {
              categoriesStats[product.category_name] = 0;
            }
            categoriesStats[product.category_name]++;
          });
        }
      });
      
      console.log('\n📊 Статистика по категориям:');
      Object.entries(categoriesStats).forEach(([category, count]) => {
        console.log(`   - ${category}: ${count} продавцов`);
      });
      
    } else {
      console.log('❌ Ошибка API:', data.error);
    }
    
  } catch (error) {
    console.error('❌ Ошибка сети:', error.message);
  }
}

testSellerAPI();
