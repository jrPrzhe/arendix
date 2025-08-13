const axios = require('axios');

// Конфигурация
const API_BASE = 'http://localhost:3000/api';
const TEST_EMAIL = 'test@example.com'; // Замените на реальный email
const TEST_PASSWORD = 'password123'; // Замените на реальный пароль

let authToken = null;

// Функция для авторизации
async function authenticate() {
  try {
    console.log('🔐 Авторизация...');
    
    const response = await axios.post(`${API_BASE}/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });
    
    if (response.data.success) {
      authToken = response.data.token;
      console.log('✅ Авторизация успешна');
      console.log('👤 Пользователь:', response.data.user.email, 'Роль:', response.data.user.role);
      return true;
    } else {
      console.log('❌ Ошибка авторизации:', response.data.error);
      return false;
    }
  } catch (error) {
    console.error('❌ Ошибка авторизации:', error.response?.data || error.message);
    return false;
  }
}

// Функция для получения бронирований клиента (тот же endpoint, что и на странице /bookings)
async function getClientBookings() {
  try {
    console.log('📋 Получение бронирований клиента...');
    
    const response = await axios.get(`${API_BASE}/client/bookings`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      },
      params: {
        page: 1,
        limit: 20,
        status: '' // Пустая строка для всех статусов
      }
    });
    
    console.log('📊 Ответ API:', {
      success: response.data.success,
      totalBookings: response.data.bookings?.length || 0,
      pagination: response.data.pagination
    });
    
    if (response.data.success && response.data.bookings) {
      console.log('📋 Список бронирований:');
      response.data.bookings.forEach((booking, index) => {
        console.log(`  ${index + 1}. ID: ${booking.id}`);
        console.log(`     Статус: ${booking.status}`);
        console.log(`     Товар: ${booking.product_name}`);
        console.log(`     Продавец: ${booking.seller_name}`);
        console.log(`     Даты: ${booking.start_date} - ${booking.end_date}`);
        console.log(`     Сумма: ${booking.total_amount}`);
        console.log(`     Создано: ${booking.created_at}`);
        console.log(`     Сообщений: ${booking.messages_count}, Непрочитанных: ${booking.unread_messages}`);
        console.log('');
      });
    }
    
    return response.data;
  } catch (error) {
    console.error('❌ Ошибка получения бронирований:', error.response?.data || error.message);
    return null;
  }
}

// Функция для получения деталей конкретного бронирования
async function getBookingDetails(bookingId) {
  try {
    console.log(`🔍 Получение деталей бронирования ${bookingId}...`);
    
    const response = await axios.get(`${API_BASE}/client/bookings/${bookingId}`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    if (response.data.success) {
      console.log('✅ Детали бронирования получены');
      console.log('📋 Данные:', response.data.booking);
    } else {
      console.log('❌ Ошибка получения деталей:', response.data.error);
    }
    
    return response.data;
  } catch (error) {
    console.error('❌ Ошибка получения деталей бронирования:', error.response?.data || error.message);
    return null;
  }
}

// Функция для обновления статуса бронирования
async function updateBookingStatus(bookingId, status, cancelReason = null) {
  try {
    console.log(`🔄 Обновление статуса бронирования ${bookingId} на "${status}"...`);
    
    const statusData = { status };
    if (cancelReason) {
      statusData.cancel_reason = cancelReason;
    }
    
    const response = await axios.patch(`${API_BASE}/client/bookings/${bookingId}/status`, statusData, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (response.data.success) {
      console.log('✅ Статус бронирования обновлен');
      console.log('📋 Результат:', response.data.booking);
    } else {
      console.log('❌ Ошибка обновления статуса:', response.data.error);
    }
    
    return response.data;
  } catch (error) {
    console.error('❌ Ошибка обновления статуса:', error.response?.data || error.message);
    return null;
  }
}

// Основная функция тестирования
async function testClientBookingsAPI() {
  try {
    console.log('🧪 Тестирование API бронирований клиента');
    console.log('=====================================\n');
    
    // Шаг 1: Авторизация
    const authSuccess = await authenticate();
    if (!authSuccess) {
      console.log('❌ Не удалось авторизоваться. Завершение теста.');
      return;
    }
    
    console.log('\n=====================================\n');
    
    // Шаг 2: Получение списка бронирований
    const bookingsData = await getClientBookings();
    if (!bookingsData || !bookingsData.success) {
      console.log('❌ Не удалось получить бронирования. Завершение теста.');
      return;
    }
    
    console.log('\n=====================================\n');
    
    // Шаг 3: Если есть бронирования, тестируем детали и обновление статуса
    if (bookingsData.bookings && bookingsData.bookings.length > 0) {
      const firstBooking = bookingsData.bookings[0];
      console.log(`🎯 Тестируем с первым бронированием: ${firstBooking.id}`);
      
      // Получаем детали
      await getBookingDetails(firstBooking.id);
      
      console.log('\n=====================================\n');
      
      // Тестируем обновление статуса (если это не завершенное или отмененное)
      if (!['completed', 'cancelled'].includes(firstBooking.status)) {
        console.log('🔄 Тестируем обновление статуса...');
        
        // Пробуем разные статусы в зависимости от текущего
        let newStatus = 'pending';
        if (firstBooking.status === 'pending') {
          newStatus = 'confirmed';
        } else if (firstBooking.status === 'confirmed') {
          newStatus = 'ready';
        }
        
        await updateBookingStatus(firstBooking.id, newStatus);
        
        // Возвращаем обратно
        console.log('\n🔄 Возвращаем исходный статус...');
        await updateBookingStatus(firstBooking.id, firstBooking.status);
      } else {
        console.log('ℹ️ Бронирование уже завершено или отменено, пропускаем тест обновления статуса');
      }
    } else {
      console.log('ℹ️ Нет бронирований для тестирования');
    }
    
    console.log('\n=====================================');
    console.log('🎉 Тестирование завершено!');
    
  } catch (error) {
    console.error('❌ Критическая ошибка тестирования:', error);
  }
}

// Запуск теста
if (require.main === module) {
  testClientBookingsAPI();
}

module.exports = {
  authenticate,
  getClientBookings,
  getBookingDetails,
  updateBookingStatus,
  testClientBookingsAPI
};
