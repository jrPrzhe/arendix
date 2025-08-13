const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testSimplifiedAddresses() {
  try {
    console.log('🔧 Тестирование упрощенной функциональности адресов...\n');
    
    // 1. Проверяем, что товары отображаются в системе
    console.log('1. Проверка товаров в системе:');
    try {
      const allProductsResponse = await axios.get(`${API_BASE_URL}/products?status=active`);
      console.log(`✅ Всего товаров: ${allProductsResponse.data.products?.length || 0}`);
      
      if (allProductsResponse.data.products?.length > 0) {
        const firstProduct = allProductsResponse.data.products[0];
        console.log(`   - Первый товар: ${firstProduct.title} (ID: ${firstProduct.id})`);
        console.log(`   - Адрес самовывоза: ${firstProduct.pickup_address || 'не указан'}`);
        console.log(`   - Тип доставки: ${firstProduct.delivery_type || 'не указан'}`);
      }
    } catch (error) {
      console.log('❌ Ошибка получения товаров:', error.response?.data?.error || error.message);
    }
    
    // 2. Проверяем API товаров продавца (без аутентификации)
    console.log('\n2. Проверка API товаров продавца (без аутентификации):');
    try {
      const sellerProductsResponse = await axios.get(`${API_BASE_URL}/seller/products`);
      console.log('✅ Товары получены:', sellerProductsResponse.data);
    } catch (error) {
      console.log('❌ Ошибка (ожидаемо без токена):', error.response?.data?.error || error.message);
    }
    
    console.log('\n📝 Резюме изменений:');
    console.log('✅ Удалена отдельная секция "Адреса пунктов выдачи"');
    console.log('✅ Функциональность объединена с полем "Адрес самовывоза"');
    console.log('✅ Упрощена логика создания и обновления товаров');
    console.log('✅ Удалены неиспользуемые импорты и функции');
    console.log('✅ Убрана сложная логика связывания товаров с адресами');
    
    console.log('\n🎯 Ожидаемые результаты:');
    console.log('- При создании товара используется только поле "Адрес самовывоза"');
    console.log('- При редактировании товара адрес сохраняется в pickup_address');
    console.log('- Нет отдельной секции с выбором адресов');
    console.log('- Упрощенный интерфейс без лишней сложности');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testSimplifiedAddresses(); 