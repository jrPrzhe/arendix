const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testSellerStorePage() {
  try {
    console.log('🔧 Тестирование API страницы магазина...\n');
    
    // Сначала получаем список продавцов, чтобы найти ID для тестирования
    console.log('📋 Получение списка продавцов...');
    const sellersResponse = await axios.get(`${API_BASE_URL}/seller/list`);
    
    if (!sellersResponse.data.success || sellersResponse.data.sellers.length === 0) {
      console.log('❌ Нет продавцов для тестирования');
      return;
    }
    
    const testSeller = sellersResponse.data.sellers[0];
    const sellerId = testSeller.id;
    
    console.log(`✅ Тестируем продавца: ${testSeller.first_name} ${testSeller.last_name} (ID: ${sellerId})`);
    
    // Тестируем получение информации о продавце
    console.log('\n🔍 Тестирование GET /api/seller/:id...');
    const sellerResponse = await axios.get(`${API_BASE_URL}/seller/${sellerId}`);
    
    if (sellerResponse.data.success) {
      const seller = sellerResponse.data.seller;
      console.log('✅ Информация о продавце получена:');
      console.log(`   - Имя: ${seller.name}`);
      console.log(`   - Email: ${seller.email}`);
      console.log(`   - Рейтинг: ${seller.rating || 0}`);
      console.log(`   - Товаров: ${seller.products_count || 0}`);
      console.log(`   - Заказов: ${seller.completed_orders || 0}`);
      console.log(`   - banner_image_url: ${seller.banner_image_url || 'не установлен'}`);
      
      if (seller.banner_image_url) {
        console.log(`   - URL баннера: http://localhost:3001${seller.banner_image_url}`);
      }
    } else {
      console.log('❌ Ошибка получения информации о продавце:', sellerResponse.data.error);
    }
    
    // Тестируем получение товаров продавца
    console.log('\n📦 Тестирование GET /api/seller/:id/products...');
    const productsResponse = await axios.get(`${API_BASE_URL}/seller/${sellerId}/products?status=active&limit=5`);
    
    if (productsResponse.data.success) {
      const products = productsResponse.data.products;
      console.log(`✅ Товары продавца получены: ${products.length} шт.`);
      
      if (products.length > 0) {
        console.log('\n📊 Первые 3 товара с проверкой primary_image:');
        products.slice(0, 3).forEach((product, index) => {
          console.log(`\n${index + 1}. ${product.title}`);
          console.log(`   ID: ${product.id}`);
          console.log(`   Цена: ${product.price_per_day} ₽/день`);
          console.log(`   Категория: ${product.category_name || 'Без категории'}`);
          console.log(`   images_count: ${product.images_count || 0}`);
          console.log(`   primary_image: ${product.primary_image || 'не установлен'}`);
          
          if (product.primary_image) {
            console.log(`   - URL превью: http://localhost:3001${product.primary_image}`);
          }
        });
        
        // Проверяем структуру ответа
        const firstProduct = products[0];
        console.log('\n🔍 Проверка структуры ответа товаров:');
        console.log('   - Есть ли поле primary_image:', 'primary_image' in firstProduct ? '✅ ДА' : '❌ НЕТ');
        console.log('   - Есть ли поле images_count:', 'images_count' in firstProduct ? '✅ ДА' : '❌ НЕТ');
        console.log('   - Тип primary_image:', typeof firstProduct.primary_image);
        console.log('   - Тип images_count:', typeof firstProduct.images_count);
        
        if (firstProduct.primary_image) {
          console.log('   - Значение primary_image:', firstProduct.primary_image);
        }
      } else {
        console.log('ℹ️ У продавца нет активных товаров');
      }
      
      console.log('\n📄 Пагинация:', productsResponse.data.pagination);
      
    } else {
      console.log('❌ API вернул ошибку:', productsResponse.data.error);
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    if (error.response) {
      console.error('Статус:', error.response.status);
      console.error('Данные:', error.response.data);
    }
  }
}

testSellerStorePage();
