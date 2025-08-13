const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testCategoryFilter() {
  try {
    console.log('🔍 Тестирование фильтрации по категориям...\n');

    // Получаем список категорий
    const categoriesResponse = await axios.get(`${API_BASE}/categories`);
    
    if (categoriesResponse.data.success) {
      console.log('✅ Категории получены:', categoriesResponse.data.categories.length);
      
      // Тестируем фильтрацию для каждой категории
      for (const category of categoriesResponse.data.categories) {
        console.log(`\n📋 Тестируем категорию: ${category.name} (ID: ${category.id})`);
        
        const productsResponse = await axios.get(`${API_BASE}/products`, {
          params: {
            category: category.id,
            status: 'active',
            limit: 5
          }
        });
        
        if (productsResponse.data.success) {
          console.log(`   Товаров в категории: ${productsResponse.data.products.length}`);
          productsResponse.data.products.forEach((product, index) => {
            console.log(`   ${index + 1}. ${product.title} - ${product.price_per_day} ₽/день`);
          });
        } else {
          console.log(`   ❌ Ошибка получения товаров: ${productsResponse.data.error}`);
        }
      }
      
      // Тестируем "Все категории" (без фильтра)
      console.log('\n📋 Тестируем "Все категории" (без фильтра)');
      const allProductsResponse = await axios.get(`${API_BASE}/products`, {
        params: {
          status: 'active',
          limit: 5
        }
      });
      
      if (allProductsResponse.data.success) {
        console.log(`   Всего товаров: ${allProductsResponse.data.products.length}`);
        allProductsResponse.data.products.forEach((product, index) => {
          console.log(`   ${index + 1}. ${product.title} - ${product.price_per_day} ₽/день`);
        });
      } else {
        console.log(`   ❌ Ошибка получения всех товаров: ${allProductsResponse.data.error}`);
      }
      
    } else {
      console.log('❌ Ошибка получения категорий:', categoriesResponse.data.error);
    }

  } catch (error) {
    console.error('❌ Ошибка:', error.response?.data || error.message);
  }
}

testCategoryFilter(); 