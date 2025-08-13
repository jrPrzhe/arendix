const fetch = require('node-fetch');

async function testSellerBookingStatus() {
  try {
    console.log('🧪 Тестируем маршрут обновления статуса бронирования продавцом...');
    
    // Тестируем доступность маршрута
    const testUrl = 'http://localhost:3001/api/seller/bookings/test-id/status';
    
    console.log('📡 URL для тестирования:', testUrl);
    
    const response = await fetch(testUrl, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test-token'
      },
      body: JSON.stringify({ status: 'confirmed' })
    });
    
    console.log('📊 HTTP статус:', response.status);
    console.log('📋 Заголовки ответа:', Object.fromEntries(response.headers.entries()));
    
    if (response.status === 401) {
      console.log('✅ Маршрут работает, но требует аутентификации (ожидаемо)');
    } else if (response.status === 404) {
      console.log('❌ Маршрут не найден');
    } else {
      console.log('⚠️ Неожиданный статус:', response.status);
    }
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 Сервер не запущен на порту 3001');
      console.log('💡 Запустите сервер командой: cd api && npm start');
    }
  }
}

testSellerBookingStatus();
