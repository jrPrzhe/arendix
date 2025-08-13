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

// Функция для получения списка бронирований
async function getBookings() {
  try {
    console.log('📋 Получение списка бронирований...');
    
    const response = await axios.get(`${API_BASE}/client/bookings`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    if (response.data.success) {
      console.log(`✅ Получено бронирований: ${response.data.bookings.length}`);
      return response.data.bookings;
    } else {
      console.log('❌ Ошибка получения бронирований:', response.data.error);
      return [];
    }
  } catch (error) {
    console.error('❌ Ошибка получения бронирований:', error.response?.data || error.message);
    return [];
  }
}

// Функция для обновления статуса бронирования
async function updateStatus(bookingId, status, cancelReason = null) {
  try {
    console.log(`🔄 Обновление статуса ${bookingId} на "${status}"...`);
    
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
      console.log('✅ Статус обновлен успешно');
      console.log('📋 Новые данные:', {
        id: response.data.booking.id,
        status: response.data.booking.status,
        updated_at: response.data.booking.updated_at
      });
      return true;
    } else {
      console.log('❌ Ошибка обновления:', response.data.error);
      return false;
    }
  } catch (error) {
    console.error('❌ Ошибка обновления статуса:', error.response?.data || error.message);
    return false;
  }
}

// Основная функция
async function testStatusUpdate() {
  try {
    console.log('🧪 Тест обновления статуса бронирования');
    console.log('=====================================\n');
    
    // Авторизация
    if (!await authenticate()) {
      return;
    }
    
    console.log('\n=====================================\n');
    
    // Получение бронирований
    const bookings = await getBookings();
    if (bookings.length === 0) {
      console.log('ℹ️ Нет бронирований для тестирования');
      return;
    }
    
    // Выбираем первое подходящее бронирование
    const testBooking = bookings.find(b => !['completed', 'cancelled'].includes(b.status)) || bookings[0];
    
    console.log(`🎯 Тестируем с бронированием: ${testBooking.id}`);
    console.log(`📋 Текущий статус: ${testBooking.status}`);
    console.log(`📦 Товар: ${testBooking.product_name}`);
    
    console.log('\n=====================================\n');
    
    // Тестируем обновление статуса
    const originalStatus = testBooking.status;
    
    // Определяем новый статус для теста
    let newStatus;
    switch (originalStatus) {
      case 'draft':
        newStatus = 'pending';
        break;
      case 'pending':
        newStatus = 'confirmed';
        break;
      case 'confirmed':
        newStatus = 'ready';
        break;
      case 'ready':
        newStatus = 'in_progress';
        break;
      case 'in_progress':
        newStatus = 'completed';
        break;
      default:
        newStatus = 'pending';
    }
    
    console.log(`🔄 Тестируем переход с "${originalStatus}" на "${newStatus}"`);
    
    // Обновляем статус
    const updateSuccess = await updateStatus(testBooking.id, newStatus);
    
    if (updateSuccess) {
      console.log('\n✅ Тест обновления статуса прошел успешно!');
      
      // Возвращаем исходный статус (если это не завершение)
      if (newStatus !== 'completed') {
        console.log(`\n🔄 Возвращаем исходный статус "${originalStatus}"...`);
        await updateStatus(testBooking.id, originalStatus);
        console.log('✅ Статус возвращен');
      }
    } else {
      console.log('\n❌ Тест обновления статуса не прошел');
    }
    
    console.log('\n=====================================');
    console.log('🎉 Тестирование завершено!');
    
  } catch (error) {
    console.error('❌ Критическая ошибка:', error);
  }
}

// Запуск
if (require.main === module) {
  testStatusUpdate();
}

module.exports = {
  authenticate,
  getBookings,
  updateStatus,
  testStatusUpdate
};
