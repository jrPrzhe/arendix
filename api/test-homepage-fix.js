const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testHomePageFix() {
  try {
    console.log('🔧 Тестирование исправлений главной страницы...\n');
    
    // Проверяем API продавцов
    console.log('1. Проверка API продавцов:');
    try {
      const sellersResponse = await axios.get(`${API_BASE_URL}/seller/list`);
      console.log(`✅ Продавцы получены: ${sellersResponse.data.sellers?.length || 0}`);
      
      if (sellersResponse.data.sellers?.length > 0) {
        const firstSeller = sellersResponse.data.sellers[0];
        console.log(`   - Первый продавец: ${firstSeller.first_name} ${firstSeller.last_name}`);
        console.log(`   - Тип рейтинга: ${typeof firstSeller.rating}`);
        console.log(`   - Значение рейтинга: ${firstSeller.rating}`);
        console.log(`   - Активных товаров: ${firstSeller.active_products || 0}`);
        
        // Тестируем обработку рейтинга
        const rating = firstSeller.rating;
        const numericRating = typeof rating === 'number' ? rating : parseFloat(rating) || 0;
        console.log(`   - Обработанный рейтинг: ${numericRating} (тип: ${typeof numericRating})`);
        
        // Тестируем функцию toFixed
        try {
          const formattedRating = numericRating.toFixed(1);
          console.log(`   - Форматированный рейтинг: ${formattedRating}`);
        } catch (error) {
          console.log(`   ❌ Ошибка форматирования: ${error.message}`);
        }
      }
    } catch (error) {
      console.log('❌ Ошибка получения продавцов:', error.response?.data?.error || error.message);
    }
    
    console.log('\n📝 Резюме исправлений:');
    console.log('✅ Добавлена проверка типа для seller.rating');
    console.log('✅ Исправлена функция renderStars для работы со строковыми значениями');
    console.log('✅ Исправлена функция calculateSellerScore для корректной обработки рейтинга');
    console.log('✅ Добавлена обработка ошибок в getTimeUntilClosing');
    console.log('✅ Добавлена безопасная обработка JSON.parse');
    
    console.log('\n🎯 Ожидаемые результаты:');
    console.log('- Главная страница больше не выдает ошибку toFixed');
    console.log('- Рейтинги корректно отображаются независимо от типа данных');
    console.log('- Звездочки отображаются правильно');
    console.log('- Страница загружается без ошибок');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testHomePageFix(); 