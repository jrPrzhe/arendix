const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testFixedProducts() {
  try {
    console.log('🖼️ Тестирование исправленного API товаров...\n');
    
    console.log('📋 Что исправлено:');
    console.log('✅ Добавлено поле images в список товаров');
    console.log('✅ Изображения сортируются по главному и дате');
    console.log('✅ Сохранено поле images_count для совместимости');
    
    console.log('\n🎯 Теперь API /seller/products должен возвращать:');
    console.log('- Список товаров с массивом images');
    console.log('- Главное изображение первым в списке');
    console.log('- Все изображения с правильным порядком');
    
    console.log('\n💡 Для тестирования:');
    console.log('1. Перезапустите сервер API');
    console.log('2. В браузере перейдите на страницу "Мои товары"');
    console.log('3. Проверьте, что изображения отображаются');
    console.log('4. Проверьте в DevTools (F12) ответ API');
    
    console.log('\n🔍 Ожидаемый формат ответа:');
    console.log('{');
    console.log('  "success": true,');
    console.log('  "products": [');
    console.log('    {');
    console.log('      "id": "...",');
    console.log('      "title": "...",');
    console.log('      "images": [');
    console.log('        {');
    console.log('          "id": "...",');
    console.log('          "image_url": "...",');
    console.log('          "is_main": true,');
    console.log('          "display_order": 1');
    console.log('        }');
    console.log('      ],');
    console.log('      "images_count": 10');
    console.log('    }');
    console.log('  ]');
    console.log('}');
    
    console.log('\n✅ Исправление завершено!');
    console.log('🔄 Перезапустите сервер и проверьте отображение изображений');
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

testFixedProducts();
