const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testBookingActions() {
  try {
    console.log('🔍 Тестирование действий с бронированиями...\n');
    
    // 1. Регистрация клиента
    console.log('1. Регистрация клиента...');
    try {
      await axios.post(`${API_BASE}/auth/register`, {
        email: 'bookingclient@test.com',
        password: 'password123',
        first_name: 'Booking',
        last_name: 'Client',
        role: 'client'
      });
      console.log('✅ Клиент зарегистрирован');
    } catch (error) {
      if (error.response?.data?.error?.includes('уже существует')) {
        console.log('ℹ️ Клиент уже существует');
      } else {
        console.log('❌ Ошибка регистрации клиента:', error.response?.data?.error);
        return;
      }
    }
    
    // 2. Регистрация продавца
    console.log('2. Регистрация продавца...');
    try {
      await axios.post(`${API_BASE}/auth/register`, {
        email: 'bookingseller@test.com',
        password: 'password123',
        first_name: 'Booking',
        last_name: 'Seller',
        role: 'seller'
      });
      console.log('✅ Продавец зарегистрирован');
    } catch (error) {
      if (error.response?.data?.error?.includes('уже существует')) {
        console.log('ℹ️ Продавец уже существует');
      } else {
        console.log('❌ Ошибка регистрации продавца:', error.response?.data?.error);
        return;
      }
    }
    
    // 3. Вход клиента
    console.log('3. Вход клиента...');
    const clientResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'bookingclient@test.com',
      password: 'password123'
    });
    const clientToken = clientResponse.data.token;
    console.log('✅ Клиент вошел в систему');
    
    // 4. Вход продавца
    console.log('4. Вход продавца...');
    const sellerResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'bookingseller@test.com',
      password: 'password123'
    });
    const sellerToken = sellerResponse.data.token;
    console.log('✅ Продавец вошел в систему');
    
    // 5. Создание товара
    console.log('5. Создание товара...');
    const productResponse = await axios.post(`${API_BASE}/seller/products`, {
      title: 'Товар для тестирования бронирований',
      description: 'Описание товара',
      price_per_day: 1500,
      deposit_amount: 7500,
      category_id: 1
    }, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    const productId = productResponse.data.product.id;
    console.log('✅ Товар создан:', productId);
    
    // 6. Создание черновика бронирования
    console.log('6. Создание черновика бронирования...');
    const draftResponse = await axios.post(`${API_BASE}/bookings/draft`, {
      product_id: productId,
      start_date: '2025-01-15',
      end_date: '2025-01-20',
      total_days: 5,
      daily_rate: 1500,
      total_amount: 7500
    }, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    const bookingId = draftResponse.data.booking.id;
    console.log('✅ Черновик создан:', bookingId);
    console.log('📋 Статус:', draftResponse.data.booking.status);
    
    // 7. Проверка бронирований клиента (должен быть черновик)
    console.log('7. Проверка бронирований клиента (черновик)...');
    const clientBookingsResponse = await axios.get(`${API_BASE}/bookings/user`, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    console.log('📋 Бронирования клиента:', clientBookingsResponse.data);
    
    // 8. Отправка бронирования продавцу
    console.log('8. Отправка бронирования продавцу...');
    const submitResponse = await axios.post(`${API_BASE}/bookings/${bookingId}/submit`, {}, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    console.log('📋 Ответ отправки:', submitResponse.data);
    
    // 9. Проверка бронирований клиента (должен быть pending)
    console.log('9. Проверка бронирований клиента (pending)...');
    const clientBookingsAfterResponse = await axios.get(`${API_BASE}/bookings/user`, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    console.log('📋 Бронирования клиента после отправки:', clientBookingsAfterResponse.data);
    
    // 10. Проверка бронирований продавца
    console.log('10. Проверка бронирований продавца...');
    const sellerBookingsResponse = await axios.get(`${API_BASE}/bookings/user`, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    console.log('📋 Бронирования продавца:', sellerBookingsResponse.data);
    
    // 11. Подтверждение бронирования продавцом
    console.log('11. Подтверждение бронирования продавцом...');
    const confirmResponse = await axios.post(`${API_BASE}/bookings/${bookingId}/confirm`, {}, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    console.log('📋 Ответ подтверждения:', confirmResponse.data);
    
    // 12. Финальная проверка статуса
    console.log('12. Финальная проверка статуса...');
    const finalBookingsResponse = await axios.get(`${API_BASE}/bookings/user`, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    console.log('📋 Финальные бронирования клиента:', finalBookingsResponse.data);
    
    console.log('\n✅ Тест завершен!');
    console.log('\n📝 Инструкции для проверки фронтенда:');
    console.log('1. Откройте http://localhost:3000');
    console.log('2. Войдите как bookingclient@test.com / password123');
    console.log('3. Перейдите в "Мои бронирования": http://localhost:3000/bookings');
    console.log('4. Проверьте, что бронирование отображается в колонке "Подтверждённые"');
    console.log('5. Попробуйте создать новое бронирование и протестировать кнопки действий');
    
  } catch (error) {
    console.error('❌ Ошибка:', error.response?.data?.error || error.message);
    console.error('Детали:', error.response?.data);
  }
}

testBookingActions(); 