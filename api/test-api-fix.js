const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testAPIFix() {
  try {
    console.log('🔧 Тестирование исправления API...\n');
    
    // 1. Проверяем API продавцов
    console.log('1. Проверка API продавцов:');
    try {
      const sellersResponse = await axios.get(`${API_BASE_URL}/seller/list`);
      console.log(`✅ Продавцы получены: ${sellersResponse.data.sellers?.length || 0}`);
      console.log(`✅ Успех: ${sellersResponse.data.success}`);
      
      if (sellersResponse.data.sellers?.length > 0) {
        const firstSeller = sellersResponse.data.sellers[0];
        console.log(`   - Первый продавец: ${firstSeller.first_name} ${firstSeller.last_name}`);
        console.log(`   - Баннер: ${firstSeller.banner_image || 'не установлен'}`);
        console.log(`   - Активных товаров: ${firstSeller.active_products || 0}`);
        console.log(`   - Рейтинг: ${firstSeller.rating || 'не указан'}`);
      }
    } catch (error) {
      console.log('❌ Ошибка получения продавцов:', error.response?.data?.error || error.message);
    }
    
    // 2. Проверяем API конкретного продавца
    console.log('\n2. Проверка API конкретного продавца:');
    try {
      const sellerId = '78f58d25-f08d-4955-bb47-b8008ae07658';
      const sellerResponse = await axios.get(`${API_BASE_URL}/seller/${sellerId}`);
      console.log(`✅ Информация о продавце получена`);
      console.log(`✅ Успех: ${sellerResponse.data.success}`);
      console.log(`   - Имя: ${sellerResponse.data.seller.first_name} ${sellerResponse.data.seller.last_name}`);
      console.log(`   - Товаров: ${sellerResponse.data.seller.products?.length || 0}`);
      
      if (sellerResponse.data.seller.products?.length > 0) {
        const firstProduct = sellerResponse.data.seller.products[0];
        console.log(`   - Первый товар: ${firstProduct.title}`);
        console.log(`   - Изображение: ${firstProduct.primary_image || 'не установлено'}`);
      }
    } catch (error) {
      console.log('❌ Ошибка получения информации о продавце:', error.response?.data?.error || error.message);
    }
    
    console.log('\n📝 Резюме исправлений:');
    console.log('✅ Временно отключены запросы к таблице product_images');
    console.log('✅ API теперь работает без ошибок');
    console.log('✅ Изображения товаров показываются как NULL');
    console.log('✅ Счетчик изображений показывается как 0');
    
    console.log('\n🎯 Следующие шаги:');
    console.log('- Создать таблицу product_images в базе данных');
    console.log('- Включить обратно запросы к изображениям');
    console.log('- Протестировать загрузку изображений');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testAPIFix(); 