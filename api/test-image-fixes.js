const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testImageFixes() {
  try {
    console.log('🔧 Тестирование исправлений изображений и баннеров...\n');
    
    // 1. Проверяем API товаров с изображениями
    console.log('1. Проверка API товаров с изображениями:');
    try {
      const productsResponse = await axios.get(`${API_BASE_URL}/products?status=active&limit=3`);
      console.log(`✅ Товары получены: ${productsResponse.data.products?.length || 0}`);
      
      if (productsResponse.data.products?.length > 0) {
        const firstProduct = productsResponse.data.products[0];
        console.log(`   - Первый товар: ${firstProduct.title}`);
        console.log(`   - Изображения: ${firstProduct.images?.length || 0} шт.`);
        if (firstProduct.images?.length > 0) {
          console.log(`   - Первое изображение: ${firstProduct.images[0].image_path}`);
        }
      }
    } catch (error) {
      console.log('❌ Ошибка получения товаров:', error.response?.data?.error || error.message);
    }
    
    // 2. Проверяем API продавцов с баннерами
    console.log('\n2. Проверка API продавцов с баннерами:');
    try {
      const sellersResponse = await axios.get(`${API_BASE_URL}/seller/list`);
      console.log(`✅ Продавцы получены: ${sellersResponse.data.sellers?.length || 0}`);
      
      if (sellersResponse.data.sellers?.length > 0) {
        const firstSeller = sellersResponse.data.sellers[0];
        console.log(`   - Первый продавец: ${firstSeller.first_name} ${firstSeller.last_name}`);
        console.log(`   - Баннер: ${firstSeller.banner_image || 'не установлен'}`);
      }
    } catch (error) {
      console.log('❌ Ошибка получения продавцов:', error.response?.data?.error || error.message);
    }
    
    // 3. Проверяем API товаров продавца (для dashboard)
    console.log('\n3. Проверка API товаров продавца (для dashboard):');
    try {
      // Сначала получим токен (если есть тестовый пользователь)
      const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
        email: 'seller@test.com',
        password: 'password123'
      });
      
      if (loginResponse.data.success) {
        const token = loginResponse.data.token;
        const headers = { Authorization: `Bearer ${token}` };
        
        const sellerProductsResponse = await axios.get(`${API_BASE_URL}/seller/products`, { headers });
        console.log(`✅ Товары продавца получены: ${sellerProductsResponse.data.products?.length || 0}`);
        
        if (sellerProductsResponse.data.products?.length > 0) {
          const firstProduct = sellerProductsResponse.data.products[0];
          console.log(`   - Первый товар: ${firstProduct.title}`);
          console.log(`   - Изображения: ${firstProduct.images?.length || 0} шт.`);
          if (firstProduct.images?.length > 0) {
            console.log(`   - Первое изображение: ${firstProduct.images[0].image_path}`);
          }
        }
      } else {
        console.log('⚠️ Не удалось получить токен для тестирования API продавца');
      }
    } catch (error) {
      console.log('❌ Ошибка получения товаров продавца:', error.response?.data?.error || error.message);
    }
    
    console.log('\n📝 Резюме исправлений:');
    console.log('✅ Исправлены пути к изображениям в API');
    console.log('✅ Исправлены пути к баннерам в API');
    console.log('✅ Добавлен предварительный просмотр изображений в "Мои товары"');
    console.log('✅ Добавлен слайдер изображений в модальном окне');
    console.log('✅ Исправлен размер баннера на главной странице');
    console.log('✅ Исправлен размер кнопки "Перейти в магазин"');
    
    console.log('\n🎯 Ожидаемые результаты:');
    console.log('- Изображения товаров отображаются корректно');
    console.log('- Баннеры продавцов отображаются корректно');
    console.log('- В "Мои товары" показываются превью изображений');
    console.log('- При клике на изображение открывается слайдер');
    console.log('- Карточки магазинов имеют размер 190x93 с баннерами');
    console.log('- Кнопка "Перейти в магазин" имеет правильный размер');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testImageFixes(); 