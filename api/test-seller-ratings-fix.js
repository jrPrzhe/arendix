const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testSellerRatingsFix() {
  try {
    console.log('🔍 Тестируем исправление рейтингов продавцов...');
    
    // 1. Получаем список продавцов в категории "Все"
    console.log('\n1️⃣ Получаем список продавцов в категории "Все"...');
    try {
      const allSellersResponse = await axios.get(`${API_BASE}/seller/list`, {
        params: {
          page: 1,
          limit: 10,
          category_id: null // Категория "Все"
        }
      });
      
      console.log('✅ Продавцы в категории "Все" получены');
      console.log(`📊 Найдено продавцов: ${allSellersResponse.data.sellers.length}`);
      
      // Показываем данные первого продавца
      if (allSellersResponse.data.sellers.length > 0) {
        const seller = allSellersResponse.data.sellers[0];
        console.log('\n📋 Данные первого продавца в категории "Все":');
        console.log(`   • Имя: ${seller.first_name} ${seller.last_name}`);
        console.log(`   • Общий рейтинг: ${seller.rating}`);
        console.log(`   • Общее количество отзывов: ${seller.total_reviews}`);
        console.log(`   • Общее количество товаров: ${seller.total_products}`);
        console.log(`   • Общее количество заказов: ${seller.total_bookings}`);
        console.log(`   • Категория "Все" - товары: ${seller.category_products}`);
        console.log(`   • Категория "Все" - заказы: ${seller.category_bookings}`);
        console.log(`   • Категория "Все" - рейтинг: ${seller.category_rating}`);
      }
    } catch (error) {
      console.error('❌ Ошибка получения продавцов в категории "Все":', error.response?.data || error.message);
    }
    
    // 2. Получаем список продавцов в категории "Свадебный декор"
    console.log('\n2️⃣ Получаем список продавцов в категории "Свадебный декор"...');
    try {
      // Сначала найдем ID категории "Свадебный декор"
      const categoriesResponse = await axios.get(`${API_BASE}/categories`);
      const weddingCategory = categoriesResponse.data.categories.find(cat => 
        cat.name.toLowerCase().includes('свадебный') || 
        cat.name.toLowerCase().includes('декор') ||
        cat.slug.includes('wedding') ||
        cat.slug.includes('decor')
      );
      
      if (!weddingCategory) {
        console.log('⚠️ Категория "Свадебный декор" не найдена, используем первую доступную');
        const firstCategory = categoriesResponse.data.categories[0];
        console.log(`   Используем категорию: ${firstCategory.name} (ID: ${firstCategory.id})`);
        
        const categorySellersResponse = await axios.get(`${API_BASE}/seller/list`, {
          params: {
            page: 1,
            limit: 10,
            category_id: firstCategory.id
          }
        });
        
        console.log('✅ Продавцы в конкретной категории получены');
        console.log(`📊 Найдено продавцов: ${categorySellersResponse.data.sellers.length}`);
        
        // Показываем данные первого продавца
        if (categorySellersResponse.data.sellers.length > 0) {
          const seller = categorySellersResponse.data.sellers[0];
          console.log('\n📋 Данные первого продавца в конкретной категории:');
          console.log(`   • Имя: ${seller.first_name} ${seller.last_name}`);
          console.log(`   • Общий рейтинг: ${seller.rating}`);
          console.log(`   • Общее количество отзывов: ${seller.total_reviews}`);
          console.log(`   • Общее количество товаров: ${seller.total_products}`);
          console.log(`   • Общее количество заказов: ${seller.total_bookings}`);
          console.log(`   • Категория - товары: ${seller.category_products}`);
          console.log(`   • Категория - заказы: ${seller.category_bookings}`);
          console.log(`   • Категория - рейтинг: ${seller.category_rating}`);
        }
      } else {
        console.log(`✅ Найдена категория: ${weddingCategory.name} (ID: ${weddingCategory.id})`);
        
        const categorySellersResponse = await axios.get(`${API_BASE}/seller/list`, {
          params: {
            page: 1,
            limit: 10,
            category_id: weddingCategory.id
          }
        });
        
        console.log('✅ Продавцы в категории "Свадебный декор" получены');
        console.log(`📊 Найдено продавцов: ${categorySellersResponse.data.sellers.length}`);
        
        // Показываем данные первого продавца
        if (categorySellersResponse.data.sellers.length > 0) {
          const seller = categorySellersResponse.data.sellers[0];
          console.log('\n📋 Данные первого продавца в категории "Свадебный декор":');
          console.log(`   • Имя: ${seller.first_name} ${seller.last_name}`);
          console.log(`   • Общий рейтинг: ${seller.rating}`);
          console.log(`   • Общее количество отзывов: ${seller.total_reviews}`);
          console.log(`   • Общее количество товаров: ${seller.total_products}`);
          console.log(`   • Общее количество заказов: ${seller.total_bookings}`);
          console.log(`   • Категория - товары: ${seller.category_products}`);
          console.log(`   • Категория - заказы: ${seller.category_bookings}`);
          console.log(`   • Категория - рейтинг: ${seller.category_rating}`);
        }
      }
    } catch (error) {
      console.error('❌ Ошибка получения продавцов в конкретной категории:', error.response?.data || error.message);
    }
    
    // 3. Сравниваем данные
    console.log('\n3️⃣ Анализируем различия...');
    console.log('📊 Теперь в категории "Все" должны отображаться:');
    console.log('   • Общий рейтинг продавца (средний по всем отзывам)');
    console.log('   • Общее количество товаров');
    console.log('   • Общее количество заказов');
    console.log('   • Общая выручка');
    console.log('\n📊 В конкретной категории отображаются:');
    console.log('   • Рейтинг только по товарам этой категории');
    console.log('   • Количество товаров только в этой категории');
    console.log('   • Количество заказов только в этой категории');
    console.log('   • Выручка только по этой категории');
    
    console.log('\n🎉 Тестирование завершено!');
    
  } catch (error) {
    console.error('❌ Критическая ошибка:', error.message);
  }
}

testSellerRatingsFix();







