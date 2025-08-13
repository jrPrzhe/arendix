const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testSellersAPI() {
  try {
    console.log('🔧 Тестирование API продавцов...\n');
    
    // Тестируем получение списка продавцов
    console.log('📋 Получение списка продавцов...');
    const sellersResponse = await axios.get(`${API_BASE_URL}/seller/list`);
    
    if (sellersResponse.data.success) {
      const sellers = sellersResponse.data.sellers;
      console.log(`✅ Найдено продавцов: ${sellers.length}`);
      
      if (sellers.length > 0) {
        const seller = sellers[0];
        console.log(`\n📊 Информация о первом продавце:`);
        console.log(`ID: ${seller.id}`);
        console.log(`Имя: ${seller.first_name} ${seller.last_name}`);
        console.log(`Email: ${seller.email}`);
        console.log(`Рейтинг: ${seller.rating || 0}`);
        console.log(`Активных товаров: ${seller.active_products || 0}`);
        console.log(`Завершенных заказов: ${seller.completed_bookings || 0}`);
        console.log(`Общая выручка: ${seller.total_revenue || 0} ₽`);
        
        // Тестируем получение информации о конкретном продавце
        console.log(`\n🔍 Получение детальной информации о продавце ${seller.id}...`);
        const sellerDetailResponse = await axios.get(`${API_BASE_URL}/seller/${seller.id}`);
        
        if (sellerDetailResponse.data.success) {
          const sellerDetail = sellerDetailResponse.data.seller;
          console.log(`✅ Детальная информация получена`);
          console.log(`Товаров: ${sellerDetail.products?.length || 0}`);
          console.log(`Отзывов: ${sellerDetail.reviews?.length || 0}`);
          
          console.log('\n🎉 Тест завершен успешно!');
          console.log(`\n📱 Для проверки в браузере откройте: http://localhost:3000/seller/${seller.id}`);
        } else {
          console.log('❌ Ошибка получения детальной информации о продавце');
        }
      } else {
        console.log('⚠️ Нет продавцов для тестирования');
      }
    } else {
      console.log('❌ Ошибка получения списка продавцов');
    }
    
  } catch (error) {
    console.error('\n❌ Тест завершился с ошибкой:', error.response?.data || error.message);
  }
}

// Запускаем тест
testSellersAPI(); 