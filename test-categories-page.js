const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testCategoriesPage() {
  console.log('🧪 Тестируем страницу категорий...\n');

  try {
    // 1. Получаем все категории
    console.log('📋 Получаем список категорий...');
    const categoriesResponse = await axios.get(`${API_BASE}/categories`);
    console.log('✅ Категории получены:', categoriesResponse.data.categories.length);
    
    if (categoriesResponse.data.categories.length > 0) {
      const firstCategory = categoriesResponse.data.categories[0];
      console.log(`   Первая категория: ${firstCategory.name} (ID: ${firstCategory.id})`);
      
      // 2. Получаем товары первой категории
      console.log(`\n📦 Получаем товары категории "${firstCategory.name}"...`);
      const productsResponse = await axios.get(`${API_BASE}/products?category=${firstCategory.id}&limit=5`);
      console.log('✅ Товары получены:', productsResponse.data.products.length);
      
      if (productsResponse.data.products.length > 0) {
        const product = productsResponse.data.products[0];
        console.log(`   Первый товар: ${product.title}`);
        console.log(`   Цена: ${product.price_per_day} ₽/день`);
        console.log(`   Город: ${product.pickup_city || 'Не указан'}`);
        console.log(`   Рейтинг: ${product.rating || 'Нет'}`);
        console.log(`   Изображений: ${product.images_count}`);
        console.log(`   Главное изображение: ${product.main_image ? 'Есть' : 'Нет'}`);
      }
    }

    // 3. Тестируем получение товаров без категории
    console.log('\n📦 Получаем все товары (без фильтра по категории)...');
    const allProductsResponse = await axios.get(`${API_BASE}/products?limit=3`);
    console.log('✅ Все товары получены:', allProductsResponse.data.products.length);
    
    // 4. Проверяем структуру ответа
    console.log('\n🔍 Проверяем структуру ответа...');
    const response = allProductsResponse.data;
    console.log('   ✅ success:', response.success);
    console.log('   ✅ products:', Array.isArray(response.products));
    console.log('   ✅ pagination:', !!response.pagination);
    
    if (response.products.length > 0) {
      const product = response.products[0];
      console.log('\n📋 Структура товара:');
      console.log('   ✅ id:', !!product.id);
      console.log('   ✅ title:', !!product.title);
      console.log('   ✅ price_per_day:', !!product.price_per_day);
      console.log('   ✅ category_name:', !!product.category_name);
      console.log('   ✅ pickup_city:', !!product.pickup_city);
      console.log('   ✅ rating:', typeof product.rating === 'number' || product.rating === null);
      console.log('   ✅ main_image:', typeof product.main_image === 'string' || product.main_image === null);
      console.log('   ✅ images:', Array.isArray(product.images));
    }

    console.log('\n🎉 Тест страницы категорий завершен успешно!');
    console.log('\n📱 Теперь можно:');
    console.log('   1. Открыть http://localhost:3000/categories');
    console.log('   2. Выбрать категорию из меню слева');
    console.log('   3. Просмотреть товары в выбранной категории');
    console.log('   4. Переходить между категориями');

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
    if (error.response) {
      console.error('   Статус:', error.response.status);
      console.error('   Данные:', error.response.data);
    }
  }
}

// Запускаем тест
testCategoriesPage();
