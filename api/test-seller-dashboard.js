const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testSellerDashboard() {
  try {
    console.log('🔧 Тестирование дашборда продавца...\n');
    
    // 1. Проверяем все товары в системе
    console.log('1. Все товары в системе:');
    try {
      const allProductsResponse = await axios.get(`${API_BASE_URL}/products?status=active`);
      console.log(`✅ Всего товаров: ${allProductsResponse.data.products?.length || 0}`);
      
      if (allProductsResponse.data.products?.length > 0) {
        allProductsResponse.data.products.forEach((product, index) => {
          console.log(`   ${index + 1}. ${product.title} (ID: ${product.id}, Продавец: ${product.seller_id})`);
        });
      }
    } catch (error) {
      console.log('❌ Ошибка получения всех товаров:', error.response?.data?.error || error.message);
    }
    
    // 2. Проверяем товары конкретного продавца через публичный API
    console.log('\n2. Товары продавца через публичный API:');
    try {
      const sellerId = '78f58d25-f08d-4955-bb47-b8008ae07658'; // ID продавца из первого товара
      const sellerProductsResponse = await axios.get(`${API_BASE_URL}/seller/${sellerId}/products`);
      console.log(`✅ Товаров у продавца ${sellerId}: ${sellerProductsResponse.data.categories?.length || 0} категорий`);
      
      if (sellerProductsResponse.data.categories) {
        sellerProductsResponse.data.categories.forEach((cat, index) => {
          console.log(`   - ${cat.name}: ${cat.products?.length || 0} товаров`);
          if (cat.products) {
            cat.products.forEach(product => {
              console.log(`     * ${product.title} (статус: ${product.status})`);
            });
          }
        });
      }
    } catch (error) {
      console.log('❌ Ошибка получения товаров продавца:', error.response?.data?.error || error.message);
    }
    
    // 3. Проверяем товары через фильтр по seller_id
    console.log('\n3. Товары через фильтр seller_id:');
    try {
      const sellerId = '78f58d25-f08d-4955-bb47-b8008ae07658';
      const filteredProductsResponse = await axios.get(`${API_BASE_URL}/products?status=active&seller_id=${sellerId}`);
      console.log(`✅ Товаров для продавца ${sellerId}: ${filteredProductsResponse.data.products?.length || 0}`);
      
      if (filteredProductsResponse.data.products?.length > 0) {
        filteredProductsResponse.data.products.forEach((product, index) => {
          console.log(`   ${index + 1}. ${product.title} (статус: ${product.status})`);
        });
      }
    } catch (error) {
      console.log('❌ Ошибка фильтрации по seller_id:', error.response?.data?.error || error.message);
    }
    
    // 4. Проверяем аутентифицированный API (без токена)
    console.log('\n4. Аутентифицированный API товаров продавца (без токена):');
    try {
      const authProductsResponse = await axios.get(`${API_BASE_URL}/seller/products`);
      console.log('✅ Товары получены:', authProductsResponse.data);
    } catch (error) {
      console.log('❌ Ошибка (ожидаемо без токена):', error.response?.data?.error || error.message);
    }
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testSellerDashboard(); 