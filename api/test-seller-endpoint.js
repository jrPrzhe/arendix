const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testSellerEndpoint() {
  try {
    console.log('🧪 Тестируем API endpoint для получения данных продавца...\n');

    // Получаем список продавцов, чтобы найти ID для тестирования
    console.log('1️⃣ Получаем список продавцов...');
    try {
      const sellersResponse = await axios.get(`${API_BASE}/seller/list?limit=1`);
      
      if (sellersResponse.data.success && sellersResponse.data.sellers.length > 0) {
        const sellerId = sellersResponse.data.sellers[0].id;
        console.log(`✅ Найден продавец с ID: ${sellerId}`);
        
        // Тестируем получение данных конкретного продавца
        console.log('\n2️⃣ Тестируем получение данных продавца...');
        try {
          const sellerResponse = await axios.get(`${API_BASE}/seller/${sellerId}`);
          
          if (sellerResponse.data.success) {
            console.log('✅ Данные продавца получены успешно:');
            console.log(`   Имя: ${sellerResponse.data.seller.first_name} ${sellerResponse.data.seller.last_name}`);
            console.log(`   Рейтинг: ${sellerResponse.data.seller.rating}`);
            console.log(`   Отзывы: ${sellerResponse.data.seller.totalReviews}`);
            console.log(`   Товары: ${sellerResponse.data.seller.totalProducts}`);
            console.log(`   Заказы: ${sellerResponse.data.seller.totalOrders}`);
          } else {
            console.log('❌ API вернул ошибку:', sellerResponse.data.error);
          }
        } catch (error) {
          console.log('❌ Ошибка получения данных продавца:', error.response?.status, error.response?.data);
        }
        
      } else {
        console.log('❌ Не удалось получить список продавцов');
      }
      
    } catch (error) {
      console.log('❌ Ошибка получения списка продавцов:', error.response?.status, error.response?.data);
    }

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

testSellerEndpoint();
