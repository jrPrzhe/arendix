const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testSellerConfirmBooking() {
  try {
    console.log('🧪 Тестирование подтверждения бронирования продавцом...\n');

    // 1. Регистрация продавца
    console.log('1️⃣ Регистрация продавца...');
    const sellerEmail = `seller-confirm-${Date.now()}@example.com`;
    
    await axios.post(`${API_BASE}/auth/register`, {
      email: sellerEmail,
      password: 'password123',
      first_name: 'Seller',
      last_name: 'Confirm',
      role: 'seller'
    });

    // 2. Логин продавца
    const sellerLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: sellerEmail,
      password: 'password123'
    });
    const sellerToken = sellerLoginResponse.data.token;
    console.log('✅ Продавец залогинен');

    // 3. Проверка списка бронирований продавца
    console.log('\n2️⃣ Проверка списка бронирований продавца...');
    const sellerBookingsResponse = await axios.get(`${API_BASE}/bookings?role=seller`, {
      headers: { 'Authorization': `Bearer ${sellerToken}` }
    });

    if (sellerBookingsResponse.data.success) {
      console.log('✅ Бронирования продавца получены:', sellerBookingsResponse.data.bookings.length);
      
      if (sellerBookingsResponse.data.bookings.length === 0) {
        console.log('📋 У продавца пока нет бронирований');
        console.log('📋 Нужно сначала создать товар и получить бронирование от клиента');
        return;
      }

      sellerBookingsResponse.data.bookings.forEach((booking, index) => {
        console.log(`   ${index + 1}. ID: ${booking.id}, Товар: ${booking.product_title}, Статус: ${booking.status}`);
        console.log(`      Клиент: ${booking.client_first_name} ${booking.client_last_name}`);
        console.log(`      Сумма: ${booking.total_amount} ₽`);
      });

      // 4. Поиск ожидающего бронирования
      const pendingBooking = sellerBookingsResponse.data.bookings.find(b => b.status === 'pending');
      if (pendingBooking) {
        console.log('\n3️⃣ Найдено ожидающее бронирование для подтверждения');
        console.log('📋 ID бронирования:', pendingBooking.id);
        console.log('📋 Товар:', pendingBooking.product_title);
        console.log('📋 Клиент:', pendingBooking.client_first_name, pendingBooking.client_last_name);

        // 5. Подтверждение бронирования
        console.log('\n4️⃣ Подтверждение бронирования...');
        const confirmResponse = await axios.post(`${API_BASE}/bookings/${pendingBooking.id}/confirm`, {}, {
          headers: { 'Authorization': `Bearer ${sellerToken}` }
        });

        if (confirmResponse.data.success) {
          console.log('✅ Бронирование подтверждено!');
        } else {
          console.log('❌ Ошибка подтверждения:', confirmResponse.data.error);
          return;
        }

        // 6. Проверка обновленного статуса
        console.log('\n5️⃣ Проверка обновленного статуса...');
        const updatedBookingsResponse = await axios.get(`${API_BASE}/bookings?role=seller`, {
          headers: { 'Authorization': `Bearer ${sellerToken}` }
        });

        if (updatedBookingsResponse.data.success) {
          const confirmedBooking = updatedBookingsResponse.data.bookings.find(b => b.id === pendingBooking.id);
          if (confirmedBooking) {
            console.log('✅ Статус обновлен:', confirmedBooking.status);
            console.log('📋 Товар:', confirmedBooking.product_title);
            console.log('📋 Клиент:', confirmedBooking.client_first_name, confirmedBooking.client_last_name);
            console.log('📋 Сумма:', confirmedBooking.total_amount, '₽');
          }
        }
      } else {
        console.log('📋 Нет ожидающих бронирований для подтверждения');
      }
    }

    console.log('\n🎉 Тестирование подтверждения бронирования завершено!');

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('📊 Статус ответа:', error.response.status);
    }
  }
}

testSellerConfirmBooking(); 