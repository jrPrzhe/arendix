const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testSellerCategoryFilter() {
  try {
    console.log('🔍 Тестирование фильтрации продавцов по категориям...\n');

    // Получаем список категорий
    const categoriesResponse = await axios.get(`${API_BASE}/categories`);
    
    if (categoriesResponse.data.success) {
      console.log('✅ Категории получены:', categoriesResponse.data.categories.length);
      
      // Тестируем фильтрацию для каждой категории
      for (const category of categoriesResponse.data.categories) {
        console.log(`\n📋 Тестируем категорию: ${category.name} (ID: ${category.id})`);
        
        // Получаем продавцов с фильтром по категории
        const sellersResponse = await axios.get(`${API_BASE}/seller/list`, {
          params: {
            category: category.id,
            limit: 10
          }
        });
        
        if (sellersResponse.data.success) {
          console.log(`   Продавцов в категории: ${sellersResponse.data.sellers.length}`);
          
          if (sellersResponse.data.sellers.length > 0) {
            sellersResponse.data.sellers.forEach((seller, index) => {
              console.log(`   ${index + 1}. ${seller.first_name} ${seller.last_name} - ${seller.products_count} товаров`);
            });
          } else {
            console.log('   ℹ️ В этой категории нет продавцов с товарами');
          }
        } else {
          console.log(`   ❌ Ошибка получения продавцов: ${sellersResponse.data.error}`);
        }
      }
      
      // Тестируем "Все категории" (без фильтра)
      console.log('\n📋 Тестируем "Все категории" (без фильтра)');
      const allSellersResponse = await axios.get(`${API_BASE}/seller/list`, {
        params: {
          limit: 10
        }
      });
      
      if (allSellersResponse.data.success) {
        console.log(`   Всего продавцов: ${allSellersResponse.data.sellers.length}`);
        allSellersResponse.data.sellers.forEach((seller, index) => {
          console.log(`   ${index + 1}. ${seller.first_name} ${seller.last_name} - ${seller.products_count} товаров`);
        });
      } else {
        console.log(`   ❌ Ошибка получения всех продавцов: ${allSellersResponse.data.error}`);
      }
      
    } else {
      console.log('❌ Ошибка получения категорий:', categoriesResponse.data.error);
    }
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

// Запускаем тест
testSellerCategoryFilter();
