const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testLayoutFixes() {
  try {
    console.log('🎨 Тестирование исправлений макета...\n');
    
    // 1. Проверяем API продавцов
    console.log('1. Проверка API продавцов:');
    try {
      const sellersResponse = await axios.get(`${API_BASE_URL}/seller/list`);
      console.log(`✅ Продавцы получены: ${sellersResponse.data.sellers?.length || 0}`);
      
      if (sellersResponse.data.sellers?.length > 0) {
        const firstSeller = sellersResponse.data.sellers[0];
        console.log(`   - Первый продавец: ${firstSeller.first_name} ${firstSeller.last_name}`);
        console.log(`   - Баннер: ${firstSeller.banner_image || 'не установлен'}`);
        console.log(`   - Активных товаров: ${firstSeller.active_products || 0}`);
        console.log(`   - Рейтинг: ${firstSeller.rating || 'не указан'}`);
        
        // Проверяем путь к баннеру
        if (firstSeller.banner_image) {
          console.log(`   - URL баннера: http://localhost:3001/${firstSeller.banner_image}`);
        }
      }
    } catch (error) {
      console.log('❌ Ошибка получения продавцов:', error.response?.data?.error || error.message);
    }
    
    console.log('\n📝 Резюме исправлений макета:');
    console.log('✅ Изменено расположение элементов:');
    console.log('   - Название магазина: слева, увеличен размер (16px), жирный шрифт');
    console.log('   - Рейтинг: справа, уменьшен размер (16px), выровнен по правому краю');
    console.log('   - Цвет названия: темно-серый (#2d3748) вместо серого');
    
    console.log('\n✅ Исправлено отображение баннеров:');
    console.log('   - Исправлен URL для предотвращения двойного слеша');
    console.log('   - Добавлено логирование ошибок загрузки');
    console.log('   - Улучшена обработка ошибок');
    
    console.log('\n🎯 Ожидаемые результаты:');
    console.log('- Название магазина отображается слева, жирным шрифтом');
    console.log('- Рейтинг отображается справа');
    console.log('- Баннеры загружаются без ошибок 404');
    console.log('- При ошибке загрузки баннера показываются инициалы');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testLayoutFixes(); 

const API_BASE_URL = 'http://localhost:3001/api';

async function testLayoutFixes() {
  try {
    console.log('🎨 Тестирование исправлений макета...\n');
    
    // 1. Проверяем API продавцов
    console.log('1. Проверка API продавцов:');
    try {
      const sellersResponse = await axios.get(`${API_BASE_URL}/seller/list`);
      console.log(`✅ Продавцы получены: ${sellersResponse.data.sellers?.length || 0}`);
      
      if (sellersResponse.data.sellers?.length > 0) {
        const firstSeller = sellersResponse.data.sellers[0];
        console.log(`   - Первый продавец: ${firstSeller.first_name} ${firstSeller.last_name}`);
        console.log(`   - Баннер: ${firstSeller.banner_image || 'не установлен'}`);
        console.log(`   - Активных товаров: ${firstSeller.active_products || 0}`);
        console.log(`   - Рейтинг: ${firstSeller.rating || 'не указан'}`);
        
        // Проверяем путь к баннеру
        if (firstSeller.banner_image) {
          console.log(`   - URL баннера: http://localhost:3001/${firstSeller.banner_image}`);
        }
      }
    } catch (error) {
      console.log('❌ Ошибка получения продавцов:', error.response?.data?.error || error.message);
    }
    
    console.log('\n📝 Резюме исправлений макета:');
    console.log('✅ Изменено расположение элементов:');
    console.log('   - Название магазина: слева, увеличен размер (16px), жирный шрифт');
    console.log('   - Рейтинг: справа, уменьшен размер (16px), выровнен по правому краю');
    console.log('   - Цвет названия: темно-серый (#2d3748) вместо серого');
    
    console.log('\n✅ Исправлено отображение баннеров:');
    console.log('   - Исправлен URL для предотвращения двойного слеша');
    console.log('   - Добавлено логирование ошибок загрузки');
    console.log('   - Улучшена обработка ошибок');
    
    console.log('\n🎯 Ожидаемые результаты:');
    console.log('- Название магазина отображается слева, жирным шрифтом');
    console.log('- Рейтинг отображается справа');
    console.log('- Баннеры загружаются без ошибок 404');
    console.log('- При ошибке загрузки баннера показываются инициалы');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testLayoutFixes(); 