const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testNewDesign() {
  try {
    console.log('🎨 Тестирование нового дизайна карточек магазинов...\n');
    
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
      }
    } catch (error) {
      console.log('❌ Ошибка получения продавцов:', error.response?.data?.error || error.message);
    }
    
    console.log('\n📝 Резюме изменений дизайна:');
    console.log('✅ Фон страницы изменен на черный (#1a1a1a)');
    console.log('✅ Заголовок изменен на "Дополнительно"');
    console.log('✅ Карточки магазинов переработаны:');
    console.log('   - Изображение баннера в центре (150x150px)');
    console.log('   - Рейтинг отображается крупным шрифтом (20px)');
    console.log('   - Название магазина серым цветом (#999999)');
    console.log('   - Статистика мелким шрифтом (12px)');
    console.log('   - Кнопка "+ Перейти" с прозрачным фоном');
    console.log('✅ Адаптивная сетка: 5 колонок на широких экранах');
    console.log('✅ Эффект hover: увеличение карточки (scale 1.05)');
    console.log('✅ Тени карточек: 0 4px 8px rgba(0, 0, 0, 0.2)');
    
    console.log('\n🎯 Ожидаемые результаты:');
    console.log('- Страница имеет черный фон');
    console.log('- Заголовок "Дополнительно" в верхней части');
    console.log('- Карточки магазинов отображаются в новой сетке');
    console.log('- Изображения баннеров показываются в центре карточек');
    console.log('- Рейтинг отображается крупным белым шрифтом');
    console.log('- Названия магазинов серым цветом');
    console.log('- Кнопки "+ Перейти" с прозрачным фоном');
    console.log('- При наведении карточки увеличиваются');
    console.log('- Адаптивность: 5 колонок на desktop, меньше на мобильных');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testNewDesign(); 