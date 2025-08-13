const http = require('http');

function testSellerAPI() {
  console.log('🔍 Тестирование API продавцов...');
  
  const options = {
    hostname: 'localhost',
    port: 3001,
    path: '/api/seller/list',
    method: 'GET'
  };
  
  const req = http.request(options, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      try {
        const response = JSON.parse(data);
        
        if (response.success) {
          console.log(`✅ Успешно получено продавцов: ${response.sellers.length}`);
          
          // Проверяем первого продавца
          if (response.sellers.length > 0) {
            const seller = response.sellers[0];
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
          response.sellers.forEach(seller => {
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
          console.log('❌ Ошибка API:', response.error);
        }
        
      } catch (error) {
        console.error('❌ Ошибка парсинга JSON:', error.message);
      }
    });
  });
  
  req.on('error', (error) => {
    console.error('❌ Ошибка сети:', error.message);
  });
  
  req.end();
}

testSellerAPI();
