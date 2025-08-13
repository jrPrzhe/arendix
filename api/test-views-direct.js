const fetch = require('node-fetch');

async function testViewsDirect() {
  try {
    console.log('🧪 Тестируем API просмотров напрямую...');
    
    // Тестируем endpoint для просмотров
    const viewsResponse = await fetch('http://localhost:3001/api/views/test/protection');
    
    console.log(`Статус ответа: ${viewsResponse.status}`);
    
    if (viewsResponse.ok) {
      const data = await viewsResponse.json();
      console.log('✅ API просмотров работает:', data);
    } else {
      console.log('❌ API просмотров не работает');
      const errorText = await viewsResponse.text();
      console.log('Текст ошибки:', errorText);
    }
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

testViewsDirect();
