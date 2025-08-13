const fetch = require('node-fetch');

async function testCategoryFiltering() {
  try {
    console.log('🧪 Тестируем фильтрацию продавцов по категориям...');
    
    // Тест 1: Получение всех категорий
    console.log('\n📡 Тест 1: Получение категорий');
    const categoriesResponse = await fetch('http://localhost:3001/api/categories');
    const categoriesData = await categoriesResponse.json();
    
    if (categoriesData.success) {
      console.log('✅ Категории загружены:', categoriesData.categories.length);
      console.log('📋 Список категорий:');
      categoriesData.categories.forEach(cat => {
        console.log(`   - ${cat.name} (ID: ${cat.id})`);
      });
      
      // Берем первую категорию для тестирования
      const testCategory = categoriesData.categories[0];
      if (testCategory) {
        console.log(`\n🎯 Тестируем с категорией: ${testCategory.name} (ID: ${testCategory.id})`);
        
        // Тест 2: Получение продавцов без фильтра
        console.log('\n📡 Тест 2: Получение всех продавцов');
        const allSellersResponse = await fetch('http://localhost:3001/api/seller/list');
        const allSellersData = await allSellersResponse.json();
        
        if (allSellersData.success) {
          console.log(`✅ Всего продавцов: ${allSellersData.sellers.length}`);
          
          // Тест 3: Получение продавцов с фильтром по категории
          console.log('\n📡 Тест 3: Получение продавцов в категории');
          const filteredSellersResponse = await fetch(`http://localhost:3001/api/seller/list?category_id=${testCategory.id}`);
          const filteredSellersData = await filteredSellersResponse.json();
          
          if (filteredSellersData.success) {
            console.log(`✅ Продавцов в категории "${testCategory.name}": ${filteredSellersData.sellers.length}`);
            
            // Показываем детали первых 3 продавцов
            console.log('\n👥 Детали продавцов в категории:');
            filteredSellersData.sellers.slice(0, 3).forEach((seller, index) => {
              console.log(`\n   ${index + 1}. ${seller.first_name} ${seller.last_name}:`);
              console.log(`      - Товаров в категории: ${seller.category_products || 0}`);
              console.log(`      - Заказов в категории: ${seller.category_bookings || 0}`);
              console.log(`      - Выручка в категории: ${seller.category_revenue || 0} ₽`);
              console.log(`      - Рейтинг в категории: ${seller.category_rating || seller.rating || 0}`);
            });
            
            // Тест 4: Тестируем сортировку
            console.log('\n📡 Тест 4: Тестируем сортировку');
            const sortTypes = ['recommended', 'rating', 'fast', 'popular', 'revenue'];
            
            for (const sortType of sortTypes) {
              const sortedResponse = await fetch(`http://localhost:3001/api/seller/list?category_id=${testCategory.id}&sort=${sortType}`);
              const sortedData = await sortedResponse.json();
              
              if (sortedData.success) {
                console.log(`✅ Сортировка "${sortType}": ${sortedData.sellers.length} продавцов`);
                
                // Показываем первого продавца для каждой сортировки
                if (sortedData.sellers.length > 0) {
                  const firstSeller = sortedData.sellers[0];
                  console.log(`   🥇 Первый: ${firstSeller.first_name} ${firstSeller.last_name}`);
                  
                  switch (sortType) {
                    case 'rating':
                      console.log(`      Рейтинг: ${firstSeller.rating || 0}`);
                      break;
                    case 'fast':
                      console.log(`      Время ответа: ${firstSeller.response_time_avg || 24} ч`);
                      break;
                    case 'popular':
                      console.log(`      Популярность: ${(firstSeller.category_bookings || 0) + (firstSeller.category_products || 0)}`);
                      break;
                    case 'revenue':
                      console.log(`      Выручка: ${firstSeller.category_revenue || 0} ₽`);
                      break;
                    default:
                      console.log(`      Общий рейтинг: ${firstSeller.rating || 0}`);
                  }
                }
              }
            }
            
          } else {
            console.log('❌ Ошибка получения отфильтрованных продавцов:', filteredSellersData.error);
          }
        } else {
          console.log('❌ Ошибка получения всех продавцов:', allSellersData.error);
        }
      } else {
        console.log('⚠️ Нет категорий для тестирования');
      }
    } else {
      console.log('❌ Ошибка загрузки категорий:', categoriesData.error);
    }
    
    console.log('\n🎉 Тестирование завершено!');
    
  } catch (error) {
    console.error('❌ Ошибка при тестировании:', error.message);
  }
}

// Запускаем тест
testCategoryFiltering();
