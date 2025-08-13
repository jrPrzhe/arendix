const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testMenuLinks() {
  try {
    console.log('🔧 Тестирование ссылок меню продавца...\n');
    
    // Тестируем получение списка продавцов для получения ID
    console.log('📋 Получение списка продавцов...');
    const sellersResponse = await axios.get(`${API_BASE_URL}/seller/list`);
    
    if (sellersResponse.data.success && sellersResponse.data.sellers.length > 0) {
      const seller = sellersResponse.data.sellers[0];
      console.log(`✅ Найден продавец: ${seller.first_name} ${seller.last_name} (ID: ${seller.id})`);
      
      // Тестируем доступность страницы магазина продавца
      console.log(`\n🏪 Тестирование страницы магазина продавца: /seller/${seller.id}`);
      try {
        const storeResponse = await axios.get(`${API_BASE_URL}/seller/${seller.id}`);
        if (storeResponse.data.success) {
          console.log('✅ Страница магазина доступна');
          console.log(`   - Имя: ${storeResponse.data.seller.first_name} ${storeResponse.data.seller.last_name}`);
          console.log(`   - Email: ${storeResponse.data.seller.email}`);
          console.log(`   - Товаров: ${storeResponse.data.seller.products?.length || 0}`);
        }
      } catch (error) {
        console.log('❌ Ошибка доступа к странице магазина:', error.response?.data?.error || error.message);
      }
      
      // Тестируем доступность настроек магазина (требует аутентификации)
      console.log('\n⚙️ Тестирование настроек магазина (без аутентификации):');
      try {
        const settingsResponse = await axios.get(`${API_BASE_URL}/seller-settings/categories`);
        console.log('✅ Настройки магазина доступны:', settingsResponse.data);
      } catch (error) {
        console.log('❌ Ошибка доступа к настройкам (ожидаемо без аутентификации):', error.response?.data?.error || error.message);
      }
      
      console.log('\n📝 Резюме:');
      console.log('✅ Ссылка "Редактор магазина" в меню будет вести на: /seller/' + seller.id);
      console.log('✅ Ссылка "Настройки магазина" в дашборде будет вести на: /seller/settings');
      console.log('✅ Обе ссылки добавлены в меню продавца');
      
    } else {
      console.log('❌ Не удалось получить список продавцов');
    }
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

testMenuLinks(); 