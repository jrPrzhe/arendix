const fetch = require('node-fetch');

async function testSellerListing() {
  const baseUrl = 'http://localhost:3001/api';
  
  try {
    console.log('🔍 Тестируем список продавцов для всех категорий...');
    const allCategoriesResponse = await fetch(`${baseUrl}/seller/list?page=1&limit=5`);
    const allCategoriesData = await allCategoriesResponse.json();
    
    if (allCategoriesData.success) {
      console.log('✅ Все категории - найдено продавцов:', allCategoriesData.sellers.length);
      if (allCategoriesData.sellers.length > 0) {
        const seller = allCategoriesData.sellers[0];
        console.log('📊 Первый продавец (все категории):');
        console.log(`   Рейтинг: ${seller.category_rating}`);
        console.log(`   Заказы: ${seller.category_bookings}`);
        console.log(`   Товары: ${seller.category_products}`);
      }
    } else {
      console.log('❌ Ошибка получения всех категорий:', allCategoriesData.message);
    }
    
    console.log('\n🔍 Тестируем список продавцов для категории "Свадебный декор"...');
    // ID категории "Свадебный декор" из базы данных
    const weddingDecorResponse = await fetch(`${baseUrl}/seller/list?page=1&limit=5&category_id=f08f62b6-aeea-4c2c-b48c-3cb8aaa6504f`);
    const weddingDecorData = await weddingDecorResponse.json();
    
    if (weddingDecorData.success) {
      console.log('✅ Свадебный декор - найдено продавцов:', weddingDecorData.sellers.length);
      if (weddingDecorData.sellers.length > 0) {
        const seller = weddingDecorData.sellers[0];
        console.log('📊 Первый продавец (свадебный декор):');
        console.log(`   Рейтинг: ${seller.category_rating}`);
        console.log(`   Заказы: ${seller.category_bookings}`);
        console.log(`   Товары: ${seller.category_products}`);
      }
    } else {
      console.log('❌ Ошибка получения свадебного декора:', weddingDecorData.message);
    }
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

// Запускаем тест
testSellerListing();
