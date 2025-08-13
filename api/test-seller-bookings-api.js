const axios = require('axios');

// Конфигурация
const API_BASE = 'http://localhost:3000/api';
const TEST_EMAIL = 'seller@example.com'; // Замените на реальный email продавца
const TEST_PASSWORD = 'password123'; // Замените на реальный пароль

let authToken = null;

// Функция для авторизации
async function authenticate() {
  try {
    console.log('🔐 Авторизация продавца...');
    
    const response = await axios.post(`${API_BASE}/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });
    
    if (response.data.success) {
      authToken = response.data.token;
      console.log('✅ Авторизация успешна');
      console.log('👤 Пользователь:', response.data.user.email, 'Роль:', response.data.user.role);
      
      if (response.data.user.role !== 'seller') {
        console.log('⚠️ Внимание: пользователь не является продавцом!');
      }
      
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

// Функция для получения бронирований продавца
async function getSellerBookings() {
  try {
    console.log('📋 Получение бронирований продавца...');
    
    const response = await axios.get(`${API_BASE}/seller/bookings`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    console.log('📊 Ответ API:', {
      success: response.data.success,
      totalBookings: response.data.bookings?.length || 0
    });
    
    if (response.data.success && response.data.bookings) {
      console.log('📋 Список бронирований:');
      response.data.bookings.forEach((booking, index) => {
        console.log(`  ${index + 1}. ID: ${booking.id}`);
        console.log(`     Статус: ${booking.status}`);
        console.log(`     Товар: ${booking.product_title}`);
        console.log(`     Клиент: ${booking.client_first_name} ${booking.client_last_name}`);
        console.log(`     Даты: ${booking.start_date} - ${booking.end_date}`);
        console.log(`     Сумма: ${booking.total_amount}`);
        console.log('');
      });
    }
    
    return response.data;
  } catch (error) {
    console.error('❌ Ошибка получения бронирований:', error.response?.data || error.message);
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
    
    const response = await axios.patch(`${API_BASE}/seller/bookings/${bookingId}/status`, statusData, {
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

// Функция для получения разрешенных переходов статусов
async function getStatusTransitions(bookingId) {
  try {
    console.log(`🔍 Получение разрешенных переходов для бронирования ${bookingId}...`);
    
    const response = await axios.get(`${API_BASE}/seller/bookings/${bookingId}`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    if (response.data.success) {
      const booking = response.data.booking;
      console.log('📋 Текущий статус:', booking.status);
      
      // Получаем разрешенные переходы на основе текущего статуса
      const allowedTransitions = {
        'draft': [],
        'pending': ['rejected'],
        'confirmed': ['ready'],
        'paid': ['ready'],
        'ready': ['in_progress'],
        'in_progress': ['completed'],
        'completed': [],
        'cancelled': [],
        'rejected': [],
        'chat_only': ['rejected']
      };
      
      const transitions = allowedTransitions[booking.status] || [];
      console.log('🔄 Разрешенные переходы:', transitions);
      
      return transitions;
    } else {
      console.log('❌ Ошибка получения деталей бронирования:', response.data.error);
      return [];
    }
  } catch (error) {
    console.error('❌ Ошибка получения деталей бронирования:', error.response?.data || error.message);
    return [];
  }
}

// Основная функция тестирования
async function testSellerBookingsAPI() {
  try {
    console.log('🧪 Тестирование API бронирований продавца');
    console.log('=====================================\n');
    
    // Шаг 1: Авторизация
    const authSuccess = await authenticate();
    if (!authSuccess) {
      console.log('❌ Не удалось авторизоваться. Завершение теста.');
      return;
    }
    
    console.log('\n=====================================\n');
    
    // Шаг 2: Получение списка бронирований
    const bookingsData = await getSellerBookings();
    if (!bookingsData || !bookingsData.success) {
      console.log('❌ Не удалось получить бронирования. Завершение теста.');
      return;
    }
    
    console.log('\n=====================================\n');
    
    // Шаг 3: Если есть бронирования, тестируем обновление статуса
    if (bookingsData.bookings && bookingsData.bookings.length > 0) {
      const firstBooking = bookingsData.bookings[0];
      console.log(`🎯 Тестируем с первым бронированием: ${firstBooking.id}`);
      
      // Получаем разрешенные переходы
      const transitions = await getStatusTransitions(firstBooking.id);
      
      console.log('\n=====================================\n');
      
      // Тестируем обновление статуса (если есть разрешенные переходы)
      if (transitions.length > 0) {
        const testStatus = transitions[0]; // Берем первый разрешенный статус
        
        console.log(`🔄 Тестируем переход с "${firstBooking.status}" на "${testStatus}"`);
        
        // Тестируем отклонение (если это pending -> rejected)
        if (firstBooking.status === 'pending' && testStatus === 'rejected') {
          console.log('📝 Тестируем отклонение бронирования...');
          
          const rejectResult = await updateBookingStatus(firstBooking.id, 'rejected', 'Тестовое отклонение');
          
          if (rejectResult && rejectResult.success) {
            console.log('✅ Отклонение прошло успешно!');
            
            // Возвращаем обратно в pending (если возможно)
            console.log('\n🔄 Возвращаем в статус pending...');
            const revertResult = await updateBookingStatus(firstBooking.id, 'pending');
            
            if (revertResult && revertResult.success) {
              console.log('✅ Возврат в pending прошел успешно!');
            } else {
              console.log('⚠️ Не удалось вернуть в pending');
            }
          } else {
            console.log('❌ Отклонение не прошло');
          }
        } else {
          console.log(`ℹ️ Тестируем переход на ${testStatus}...`);
          await updateBookingStatus(firstBooking.id, testStatus);
        }
      } else {
        console.log('ℹ️ Нет доступных переходов статусов для тестирования');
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
  testSellerBookingsAPI();
}

module.exports = {
  authenticate,
  getSellerBookings,
  updateBookingStatus,
  getStatusTransitions,
  testSellerBookingsAPI
};
