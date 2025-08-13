const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testProductWithBookings() {
  try {
    console.log('🔧 Тестирование отображения забронированных товаров...\n');
    
    // Получаем список товаров
    const productsResponse = await axios.get(`${API_BASE_URL}/products`);
    
    if (productsResponse.data.success && productsResponse.data.products.length > 0) {
      const product = productsResponse.data.products[0];
      console.log(`📦 Тестируем товар: ${product.title}`);
      console.log(`ID товара: ${product.id}`);
      
      // Получаем детальную информацию о товаре
      const productDetailResponse = await axios.get(`${API_BASE_URL}/products/${product.id}`);
      
      if (productDetailResponse.data.success) {
        const productDetail = productDetailResponse.data.product;
        
        console.log('\n📊 Информация о товаре:');
        console.log(`Название: ${productDetail.title}`);
        console.log(`Общее количество: ${productDetail.quantity} шт.`);
        console.log(`Доступно сейчас: ${productDetail.available_quantity} шт.`);
        console.log(`Забронировано: ${productDetail.total_booked_quantity || 0} шт.`);
        
        if (productDetail.booked_items && productDetail.booked_items.length > 0) {
          console.log('\n📅 Забронированные товары:');
          productDetail.booked_items.forEach((item, index) => {
            console.log(`${index + 1}. ${item.booked_quantity} шт. - ${item.start_date} до ${item.end_date} (${item.status})`);
          });
        } else {
          console.log('\n📅 Нет забронированных товаров');
        }
        
        console.log('\n🎉 Тест завершен успешно!');
        console.log(`\n📱 Для проверки в браузере откройте: http://localhost:3000/product/${product.id}`);
        
      } else {
        console.log('❌ Ошибка получения детальной информации о товаре');
      }
    } else {
      console.log('❌ Нет товаров для тестирования');
    }
    
  } catch (error) {
    console.error('\n❌ Тест завершился с ошибкой:', error.response?.data || error.message);
  }
}

// Запускаем тест
testProductWithBookings(); 