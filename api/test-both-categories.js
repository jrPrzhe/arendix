const fetch = require('node-fetch');

async function testBothCategories() {
  const baseUrl = 'http://localhost:3001/api';
  
  try {
    console.log('🔍 Тестируем обе категории...');
    
    // Проверяем API для категории "Все"
    console.log('\n📊 API - Категория "Все":');
    const allCategoriesResponse = await fetch(`${baseUrl}/seller/list?page=1&limit=20`);
    const allCategoriesData = await allCategoriesResponse.json();
    
    if (allCategoriesData.success) {
      const seller = allCategoriesData.sellers.find(s => s.email === '4@mail.ru');
      if (seller) {
        console.log(`   Продавец: ${seller.first_name} ${seller.last_name}`);
        console.log(`   category_rating: ${seller.category_rating}`);
        console.log(`   category_bookings: ${seller.category_bookings}`);
        console.log(`   category_products: ${seller.category_products}`);
      }
    }
    
    // Проверяем API для категории "Свадебный декор"
    console.log('\n📊 API - Категория "Свадебный декор":');
    const weddingDecorResponse = await fetch(`${baseUrl}/seller/list?page=1&limit=20&category_id=f08f62b6-aeea-4c2c-b48c-3cb8aaa6504f`);
    const weddingDecorData = await weddingDecorResponse.json();
    
    if (weddingDecorData.success) {
      const seller = weddingDecorData.sellers.find(s => s.email === '4@mail.ru');
      if (seller) {
        console.log(`   Продавец: ${seller.first_name} ${seller.last_name}`);
        console.log(`   category_rating: ${seller.category_rating}`);
        console.log(`   category_bookings: ${seller.category_bookings}`);
        console.log(`   category_products: ${seller.category_products}`);
      }
    }
    
    console.log('\n✅ Теперь фронтенд должен отображать:');
    console.log('   В категории "Все": рейтинг 3.0, 10 заказов, 8 товаров');
    console.log('   В категории "Свадебный декор": рейтинг 3.0, 2 заказа, 4 товара');
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

// Запускаем тест
testBothCategories();
