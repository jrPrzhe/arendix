const fetch = require('node-fetch');

async function testFrontendFix() {
  const baseUrl = 'http://localhost:3001/api';
  
  try {
    console.log('🔍 Тестируем исправление фронтенда...');
    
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
        console.log(`   total_reviews: ${seller.total_reviews}`);
        console.log(`   rating: ${seller.rating}`);
        
        // Проверяем, что данные корректны для фронтенда
        const frontendRating = parseFloat(seller.category_rating) || 0;
        const frontendReviews = seller.total_reviews || 0;
        
        console.log(`\n   ✅ Фронтенд получит:`);
        console.log(`      Рейтинг: ${frontendRating.toFixed(1)}`);
        console.log(`      Отзывы: ${frontendReviews}`);
        
        if (frontendRating > 0) {
          console.log(`   🎉 Рейтинг исправлен! Теперь отображается ${frontendRating.toFixed(1)} вместо 0.0`);
        } else {
          console.log(`   ❌ Рейтинг все еще 0.0`);
        }
      } else {
        console.log('   Продавец не найден');
      }
    }
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

// Запускаем тест
testFrontendFix();
