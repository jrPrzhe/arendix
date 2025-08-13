const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testBannerAndImages() {
  try {
    console.log('🔧 Тестирование баннеров и изображений...\n');
    
    // 1. Проверяем API продавцов с баннерами
    console.log('1. Проверка API продавцов с баннерами:');
    try {
      const sellersResponse = await axios.get(`${API_BASE_URL}/seller/list`);
      console.log(`✅ Продавцы получены: ${sellersResponse.data.sellers?.length || 0}`);
      
      if (sellersResponse.data.sellers?.length > 0) {
        const firstSeller = sellersResponse.data.sellers[0];
        console.log(`   - Первый продавец: ${firstSeller.first_name} ${firstSeller.last_name}`);
        console.log(`   - Баннер: ${firstSeller.banner_image || 'не установлен'}`);
        console.log(`   - Активных товаров: ${firstSeller.active_products || 0}`);
      }
    } catch (error) {
      console.log('❌ Ошибка получения продавцов:', error.response?.data?.error || error.message);
    }
    
    // 2. Проверяем API товаров
    console.log('\n2. Проверка API товаров:');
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
    
    // 3. Проверяем папки для загрузки
    console.log('\n3. Проверка папок для загрузки:');
    const fs = require('fs');
    const path = require('path');
    
    const uploadsDir = path.join(__dirname, 'uploads');
    const productsDir = path.join(uploadsDir, 'products');
    const bannersDir = path.join(uploadsDir, 'banners');
    
    if (fs.existsSync(uploadsDir)) {
      console.log('✅ Папка uploads существует');
    } else {
      console.log('❌ Папка uploads не найдена');
    }
    
    if (fs.existsSync(productsDir)) {
      console.log('✅ Папка uploads/products существует');
    } else {
      console.log('❌ Папка uploads/products не найдена');
    }
    
    if (fs.existsSync(bannersDir)) {
      console.log('✅ Папка uploads/banners существует');
    } else {
      console.log('❌ Папка uploads/banners не найдена');
    }
    
    console.log('\n📝 Резюме исправлений:');
    console.log('✅ Обновлен API для получения списка продавцов с баннерами');
    console.log('✅ Исправлен middleware для загрузки в правильные папки');
    console.log('✅ Исправлено сохранение изображений товаров');
    console.log('✅ Добавлено отображение баннеров на главной странице');
    console.log('✅ Обновлен дизайн карточек магазинов');
    
    console.log('\n🎯 Ожидаемые результаты:');
    console.log('- Баннеры продавцов отображаются на главной странице');
    console.log('- Карточки магазинов имеют размер 190x93 с закругленными углами');
    console.log('- При создании товара можно загружать несколько изображений');
    console.log('- Изображения сохраняются в папку uploads/products');
    console.log('- Баннеры сохраняются в папку uploads/banners');
    console.log('- На странице товара отображается слайдер с изображениями');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testBannerAndImages(); 