const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

// Тестовые данные
const testData = {
  sellerEmail: '4@mail.ru',
  sellerPassword: '444444', // Предполагаемый пароль
  bookingId: '98a021cf-2c71-425a-b777-baea80c27e22' // ID из ошибки
};

async function testSellerBookingStatus() {
  try {
    console.log('🔍 Тестируем изменение статуса бронирования продавцом...');
    
    // 1. Авторизация продавца
    console.log('\n1️⃣ Авторизация продавца...');
    console.log('📧 Отправляем данные:', { email: testData.sellerEmail, password: '***' });
    
    let loginResponse;
    try {
      loginResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: testData.sellerEmail,
        password: testData.sellerPassword
      });
      
      console.log('📡 Ответ сервера:', loginResponse.status, loginResponse.data);
      
      if (!loginResponse.data.token) {
        throw new Error('Ошибка авторизации продавца: токен не получен');
      }
    } catch (loginError) {
      console.error('❌ Ошибка авторизации:', loginError.response?.status, loginError.response?.data);
      throw new Error(`Ошибка авторизации: ${loginError.response?.data?.error || loginError.message}`);
    }
    
    const sellerToken = loginResponse.data.token;
    console.log('✅ Продавец авторизован, токен получен');
    
    // 2. Получаем список бронирований продавца
    console.log('\n2️⃣ Получаем список бронирований продавца...');
    const bookingsResponse = await axios.get(`${API_BASE}/bookings?role=seller`, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    
    if (!bookingsResponse.data.success) {
      throw new Error('Ошибка получения бронирований');
    }
    
    console.log(`✅ Получено бронирований: ${bookingsResponse.data.bookings.length}`);
    bookingsResponse.data.bookings.forEach(booking => {
      console.log(`   - ID: ${booking.id}, Статус: ${booking.status}, Товар: ${booking.product_title}`);
    });
    
    // 3. Проверяем конкретное бронирование
    console.log(`\n3️⃣ Проверяем бронирование ${testData.bookingId}...`);
    const specificBooking = bookingsResponse.data.bookings.find(b => b.id === testData.bookingId);
    
    if (!specificBooking) {
      console.log('⚠️ Бронирование не найдено в списке продавца');
      console.log('🔍 Возможные причины:');
      console.log('   - Бронирование принадлежит другому продавцу');
      console.log('   - Бронирование не существует');
      console.log('   - Проблема с правами доступа');
      return;
    }
    
    console.log('✅ Бронирование найдено:', {
      id: specificBooking.id,
      status: specificBooking.status,
      product_title: specificBooking.product_title,
      client_email: specificBooking.client_email
    });
    
    // 4. Пробуем изменить статус на "confirmed"
    console.log('\n4️⃣ Пробуем изменить статус на "confirmed"...');
    try {
      const statusUpdateResponse = await axios.patch(
        `${API_BASE}/bookings/${testData.bookingId}/status`,
        { status: 'confirmed' },
        { headers: { Authorization: `Bearer ${sellerToken}` } }
      );
      
      console.log('✅ Статус успешно изменен:', statusUpdateResponse.data);
    } catch (statusError) {
      console.error('❌ Ошибка изменения статуса:', statusError.response?.data || statusError.message);
    }
    
    // 5. Пробуем изменить статус на "ready"
    console.log('\n5️⃣ Пробуем изменить статус на "ready"...');
    try {
      const statusUpdateResponse = await axios.patch(
        `${API_BASE}/bookings/${testData.bookingId}/status`,
        { status: 'ready' },
        { headers: { Authorization: `Bearer ${sellerToken}` } }
      );
      
      console.log('✅ Статус успешно изменен:', statusUpdateResponse.data);
    } catch (statusError) {
      console.error('❌ Ошибка изменения статуса:', statusError.response?.data || statusError.message);
    }
    
    // 6. Пробуем изменить статус на "in_progress"
    console.log('\n6️⃣ Пробуем изменить статус на "in_progress"...');
    try {
      const statusUpdateResponse = await axios.patch(
        `${API_BASE}/bookings/${testData.bookingId}/status`,
        { status: 'in_progress' },
        { headers: { Authorization: `Bearer ${sellerToken}` } }
      );
      
      console.log('✅ Статус успешно изменен:', statusUpdateResponse.data);
    } catch (statusError) {
      console.error('❌ Ошибка изменения статуса:', statusError.response?.data || statusError.message);
    }
    
    // 7. Пробуем завершить аренду (статус "completed")
    console.log('\n7️⃣ Пробуем завершить аренду (статус "completed")...');
    try {
      const statusUpdateResponse = await axios.patch(
        `${API_BASE}/bookings/${testData.bookingId}/status`,
        { status: 'completed' },
        { headers: { Authorization: `Bearer ${sellerToken}` } }
      );
      
      console.log('✅ Аренда успешно завершена:', statusUpdateResponse.data);
    } catch (statusError) {
      console.error('❌ Ошибка завершения аренды:', statusError.response?.data || statusError.message);
    }
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.response?.data || error.message);
    
    if (error.response?.status === 404) {
      console.log('\n🔍 Возможные причины ошибки 404:');
      console.log('   - Бронирование не существует');
      console.log('   - Неправильный ID бронирования');
      console.log('   - Проблема с маршрутизацией');
    }
    
    if (error.response?.status === 403) {
      console.log('\n🔍 Возможные причины ошибки 403:');
      console.log('   - Недостаточно прав доступа');
      console.log('   - Бронирование принадлежит другому продавцу');
      console.log('   - Проблема с аутентификацией');
    }
  }
}

// Запускаем тест
testSellerBookingStatus();
