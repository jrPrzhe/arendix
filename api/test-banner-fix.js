const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testBannerFix() {
  try {
    console.log('🔧 Тестирование исправления баннера...\n');
    
    // Получаем список продавцов
    console.log('📋 Получение списка продавцов...');
    const sellersResponse = await axios.get(`${API_BASE_URL}/seller/list`);
    
    if (!sellersResponse.data.success || sellersResponse.data.sellers.length === 0) {
      console.log('❌ Нет продавцов для тестирования');
      return;
    }
    
    const testSeller = sellersResponse.data.sellers[0];
    console.log(`✅ Тестируем продавца: ${testSeller.first_name} ${testSeller.last_name}`);
    console.log(`   - primary_image: ${testSeller.primary_image || 'не установлен'}`);
    
    if (testSeller.primary_image) {
      console.log(`   - URL баннера: http://localhost:3001${testSeller.primary_image}`);
    }
    
    // Тестируем конкретного продавца
    console.log('\n🔍 Тестирование GET /api/seller/:id...');
    const sellerResponse = await axios.get(`${API_BASE_URL}/seller/${testSeller.id}`);
    
    if (sellerResponse.data.success) {
      const seller = sellerResponse.data.seller;
      console.log('✅ Информация о продавце получена:');
      console.log(`   - banner_image_url: ${seller.banner_image_url || 'не установлен'}`);
      
      if (seller.banner_image_url) {
        console.log(`   - URL баннера: http://localhost:3001${seller.banner_image_url}`);
        
        // Проверяем, что URL начинается со слеша
        if (seller.banner_image_url.startsWith('/')) {
          console.log('   ✅ URL корректно начинается со слеша');
        } else {
          console.log('   ❌ URL НЕ начинается со слеша');
        }
      }
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    if (error.response) {
      console.error('Статус:', error.response.status);
      console.error('Данные:', error.response.data);
    }
  }
}

testBannerFix();
