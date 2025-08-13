const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testUIFixes() {
  try {
    console.log('🎨 Тестирование исправлений UI/UX...\n');
    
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
    
    console.log('\n📝 Резюме исправлений UI/UX:');
    console.log('✅ Улучшены карточки для белого фона:');
    console.log('   - Добавлена тонкая рамка (#e2e8f0)');
    console.log('   - Уменьшена тень (0 2px 8px rgba(0, 0, 0, 0.1))');
    console.log('   - Уменьшен hover эффект (scale 1.02 вместо 1.05)');
    console.log('   - Добавлен hover эффект для рамки');
    
    console.log('\n✅ Исправлено центрирование главной страницы:');
    console.log('   - Добавлен flexbox для HomeContainer');
    console.log('   - Добавлено align-items: center');
    console.log('   - Добавлен width: 100% для SellerGrid');
    
    console.log('\n✅ Исправлено отображение баннеров:');
    console.log('   - Исправлен путь к изображениям');
    console.log('   - Добавлена обработка ошибок загрузки');
    console.log('   - Добавлен fallback на инициалы');
    
    console.log('\n🎯 Ожидаемые результаты:');
    console.log('- Карточки хорошо видны на белом фоне');
    console.log('- Главная страница отцентрирована');
    console.log('- Баннеры магазинов отображаются корректно');
    console.log('- При ошибке загрузки баннера показываются инициалы');
    console.log('- Hover эффекты работают плавно');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testUIFixes(); 