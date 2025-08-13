const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testFixes() {
  try {
    console.log('🔧 Тестирование исправлений...\n');
    
    // 1. Тестируем увеличенный лимит на главной странице
    console.log('1️⃣ Тестирование увеличенного лимита для главной страницы...');
    const mainPageResponse = await axios.get(`${API_BASE_URL}/seller/list?limit=50`);
    
    if (mainPageResponse.data.success) {
      const sellers = mainPageResponse.data.sellers;
      const ourSeller = sellers.find(s => s.email === 'topbloggirs@gmail.com');
      
      if (ourSeller) {
        console.log('✅ Продавец topbloggirs@gmail.com найден на главной странице!');
        console.log(`   ID: ${ourSeller.id}`);
        console.log(`   Активных товаров: ${ourSeller.products_count}`);
        console.log(`   Рейтинг: ${ourSeller.rating}`);
      } else {
        console.log('❌ Продавец topbloggirs@gmail.com все еще не найден');
      }
      
      console.log(`   Всего продавцов: ${sellers.length}`);
    } else {
      console.log('❌ Ошибка получения списка продавцов:', mainPageResponse.data.error);
    }
    
    // 2. Тестируем API товаров продавца
    console.log('\n2️⃣ Тестирование API товаров продавца...');
    const sellerId = '92896506-1201-4518-8b43-e566132bb080';
    const productsResponse = await axios.get(`${API_BASE_URL}/seller/${sellerId}/products?status=active`);
    
    if (productsResponse.data.success) {
      const products = productsResponse.data.products;
      console.log(`✅ Товары продавца получены: ${products.length} товаров`);
      
      if (products.length > 0) {
        console.log('Первый товар:');
        console.log(`   Название: ${products[0].title}`);
        console.log(`   Статус: ${products[0].status}`);
        console.log(`   Категория: ${products[0].category_name}`);
        console.log(`   Изображений: ${products[0].images_count}`);
      }
    } else {
      console.log('❌ Ошибка получения товаров:', productsResponse.data.error);
    }
    
    // 3. Тестируем API статистики продавца (требует токен)
    console.log('\n3️⃣ Тестирование API статистики продавца...');
    console.log('   ⚠️ Требует аутентификацию - пропускаем');
    
    // 4. Проверяем, что товары отображаются на странице магазина
    console.log('\n4️⃣ Проверка отображения товаров на странице магазина...');
    const storePageResponse = await axios.get(`${API_BASE_URL}/seller/${sellerId}/products?status=active&limit=100`);
    
    if (storePageResponse.data.success) {
      const storeProducts = storePageResponse.data.products;
      console.log(`✅ Товары для страницы магазина: ${storeProducts.length} товаров`);
      
      // Проверяем, что товары имеют все необходимые поля
      if (storeProducts.length > 0) {
        const product = storeProducts[0];
        const requiredFields = ['id', 'title', 'description', 'price_per_day', 'status', 'category_name'];
        const missingFields = requiredFields.filter(field => !product[field]);
        
        if (missingFields.length === 0) {
          console.log('✅ Все необходимые поля товара присутствуют');
        } else {
          console.log('❌ Отсутствуют поля:', missingFields);
        }
      }
    } else {
      console.log('❌ Ошибка получения товаров для страницы магазина:', storePageResponse.data.error);
    }
    
    console.log('\n✅ Тестирование исправлений завершено');
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
    if (error.response) {
      console.error('Статус:', error.response.status);
      console.error('Данные:', error.response.data);
    }
  }
}

testFixes(); 