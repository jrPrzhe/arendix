const fetch = require('node-fetch');

async function testFetch() {
  try {
    console.log('🧪 Тестируем node-fetch...');
    
    // Тест 1: Простой GET запрос к JSONPlaceholder API
    console.log('\n📡 Тест 1: GET запрос к JSONPlaceholder');
    const response1 = await fetch('https://jsonplaceholder.typicode.com/posts/1');
    const data1 = await response1.json();
    console.log('✅ Статус:', response1.status);
    console.log('📄 Данные:', JSON.stringify(data1, null, 2));
    
    // Тест 2: POST запрос
    console.log('\n📡 Тест 2: POST запрос к JSONPlaceholder');
    const postData = {
      title: 'Test Post',
      body: 'This is a test post from node-fetch',
      userId: 1
    };
    
    const response2 = await fetch('https://jsonplaceholder.typicode.com/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(postData)
    });
    
    const data2 = await response2.json();
    console.log('✅ Статус:', response2.status);
    console.log('📄 Ответ:', JSON.stringify(data2, null, 2));
    
    // Тест 3: Проверка заголовков
    console.log('\n📡 Тест 3: Проверка заголовков');
    const response3 = await fetch('https://httpbin.org/headers');
    const data3 = await response3.json();
    console.log('✅ Статус:', response3.status);
    console.log('📋 Заголовки:', JSON.stringify(data3.headers, null, 2));
    
    console.log('\n🎉 Все тесты прошли успешно!');
    
  } catch (error) {
    console.error('❌ Ошибка при тестировании:', error.message);
  }
}

// Запускаем тест
testFetch();
