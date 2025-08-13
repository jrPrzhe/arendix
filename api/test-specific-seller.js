const fetch = require('node-fetch');

async function testSpecificSeller() {
  const baseUrl = 'http://localhost:3001/api';
  
  try {
    console.log('🔍 Тестируем продавца "444 444" в разных категориях...');
    
    // Проверяем в категории "Все"
    console.log('\n📊 Категория "Все":');
    const allCategoriesResponse = await fetch(`${baseUrl}/seller/list?page=1&limit=10`);
    const allCategoriesData = await allCategoriesResponse.json();
    
    if (allCategoriesData.success) {
      const seller = allCategoriesData.sellers.find(s => s.email === '4@mail.ru');
      if (seller) {
        console.log(`   Продавец: ${seller.first_name} ${seller.last_name}`);
        console.log(`   Рейтинг в категории: ${seller.category_rating}`);
        console.log(`   Заказы в категории: ${seller.category_bookings}`);
        console.log(`   Товары в категории: ${seller.category_products}`);
        console.log(`   Общий рейтинг: ${seller.rating}`);
        console.log(`   Всего отзывов: ${seller.total_reviews}`);
      } else {
        console.log('   Продавец не найден в категории "Все"');
      }
    }
    
    // Проверяем в категории "Свадебный декор"
    console.log('\n📊 Категория "Свадебный декор":');
    const weddingDecorResponse = await fetch(`${baseUrl}/seller/list?page=1&limit=10&category_id=f08f62b6-aeea-4c2c-b48c-3cb8aaa6504f`);
    const weddingDecorData = await weddingDecorResponse.json();
    
    if (weddingDecorData.success) {
      const seller = weddingDecorData.sellers.find(s => s.email === '4@mail.ru');
      if (seller) {
        console.log(`   Продавец: ${seller.first_name} ${seller.last_name}`);
        console.log(`   Рейтинг в категории: ${seller.category_rating}`);
        console.log(`   Заказы в категории: ${seller.category_bookings}`);
        console.log(`   Товары в категории: ${seller.category_products}`);
        console.log(`   Общий рейтинг: ${seller.rating}`);
        console.log(`   Всего отзывов: ${seller.total_reviews}`);
      } else {
        console.log('   Продавец не найден в категории "Свадебный декор"');
      }
    }
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

// Запускаем тест
testSpecificSeller();
