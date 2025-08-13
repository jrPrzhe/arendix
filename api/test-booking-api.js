const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testBookingAPI() {
  try {
    console.log('🧪 Тестирование API бронирований...');
    
    // Тест 1: Проверка health endpoint
    console.log('\n1. Проверка health endpoint...');
    const healthResponse = await axios.get(`${API_BASE.replace('/api', '')}/health`);
    console.log('✅ Health check:', healthResponse.data);
    
    // Тест 2: Проверка endpoint /bookings (без авторизации)
    console.log('\n2. Проверка endpoint /bookings (без авторизации)...');
    try {
      const bookingsResponse = await axios.get(`${API_BASE}/bookings`);
      console.log('❌ Ошибка: получили ответ без авторизации:', bookingsResponse.data);
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Правильно: требуется авторизация');
      } else {
        console.log('❌ Неожиданная ошибка:', error.response?.data || error.message);
      }
    }
    
    // Тест 3: Проверка endpoint /bookings/user (без авторизации)
    console.log('\n3. Проверка endpoint /bookings/user (без авторизации)...');
    try {
      const bookingsUserResponse = await axios.get(`${API_BASE}/bookings/user`);
      console.log('❌ Ошибка: получили ответ без авторизации:', bookingsUserResponse.data);
    } catch (error) {
      if (error.response?.status === 404) {
        console.log('✅ Правильно: endpoint /bookings/user не найден (как и ожидалось)');
      } else if (error.response?.status === 401) {
        console.log('✅ Правильно: требуется авторизация');
      } else {
        console.log('❌ Неожиданная ошибка:', error.response?.data || error.message);
      }
    }
    
    console.log('\n✅ Тестирование завершено');
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
    if (error.response) {
      console.error('Детали ответа:', error.response.data);
    }
  }
}

testBookingAPI(); 