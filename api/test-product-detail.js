const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testProductDetail() {
  try {
    console.log('🔍 Тестирование получения товара...\n');

    // Сначала получим список товаров, чтобы узнать их ID
    console.log('1️⃣ Получение списка товаров...');
    try {
      const productsResponse = await axios.get(`${API_BASE}/products`);
      console.log('✅ Список товаров получен:', {
        success: productsResponse.data.success,
        count: productsResponse.data.products?.length || 0
      });

      if (productsResponse.data.products && productsResponse.data.products.length > 0) {
        const firstProduct = productsResponse.data.products[0];
        console.log('📦 Первый товар:', {
          id: firstProduct.id,
          title: firstProduct.title,
          price: firstProduct.price_per_day
        });

        // Тест получения конкретного товара
        console.log('\n2️⃣ Тест получения товара по ID...');
        try {
          const productDetailResponse = await axios.get(`${API_BASE}/products/${firstProduct.id}`);
          console.log('✅ Детали товара получены:', {
            success: productDetailResponse.data.success,
            title: productDetailResponse.data.product?.title,
            price: productDetailResponse.data.product?.price_per_day,
            images: productDetailResponse.data.product?.images?.length || 0,
            reviews: productDetailResponse.data.product?.reviews?.length || 0
          });
        } catch (error) {
          console.log('❌ Ошибка получения товара:', error.response?.data || error.message);
          console.log('Статус:', error.response?.status);
        }
      } else {
        console.log('⚠️ Товары не найдены');
      }

    } catch (error) {
      console.log('❌ Ошибка получения списка товаров:', error.response?.data || error.message);
    }

    // Тест с несуществующим ID
    console.log('\n3️⃣ Тест с несуществующим ID...');
    try {
      const fakeIdResponse = await axios.get(`${API_BASE}/products/fake-id-123`);
      console.log('✅ Ответ с несуществующим ID:', fakeIdResponse.data);
    } catch (error) {
      console.log('❌ Ошибка с несуществующим ID:', error.response?.data || error.message);
      console.log('Статус:', error.response?.status);
    }

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testProductDetail(); 