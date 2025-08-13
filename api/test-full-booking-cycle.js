const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testFullBookingCycle() {
  try {
    console.log('🧪 Тестирование полного цикла бронирования...\n');

    // 1. Регистрация клиента
    console.log('1️⃣ Регистрация клиента...');
    const clientEmail = `full-cycle-${Date.now()}@example.com`;
    
    const clientRegisterResponse = await axios.post(`${API_BASE}/auth/register`, {
      email: clientEmail,
      password: 'password123',
      first_name: 'FullCycle',
      last_name: 'Client',
      role: 'client'
    });

    console.log('✅ Клиент зарегистрирован');

    // 2. Логин клиента
    console.log('\n2️⃣ Логин клиента...');
    const clientLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: clientEmail,
      password: 'password123'
    });

    const clientToken = clientLoginResponse.data.token;
    console.log('✅ Клиент залогинен');

    // 3. Регистрация продавца
    console.log('\n3️⃣ Регистрация продавца...');
    const sellerEmail = `seller-cycle-${Date.now()}@example.com`;
    
    const sellerRegisterResponse = await axios.post(`${API_BASE}/auth/register`, {
      email: sellerEmail,
      password: 'password123',
      first_name: 'FullCycle',
      last_name: 'Seller',
      role: 'seller'
    });

    console.log('✅ Продавец зарегистрирован');

    // 4. Логин продавца
    console.log('\n4️⃣ Логин продавца...');
    const sellerLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: sellerEmail,
      password: 'password123'
    });

    const sellerToken = sellerLoginResponse.data.token;
    console.log('✅ Продавец залогинен');

    // 5. Получение существующего товара
    console.log('\n5️⃣ Получение существующего товара...');
    const productsResponse = await axios.get(`${API_BASE}/products`);
    
    if (!productsResponse.data.products || productsResponse.data.products.length === 0) {
      console.log('❌ Нет доступных товаров');
      return;
    }

    const product = productsResponse.data.products[0];
    console.log('✅ Выбран товар:', product.title, '(ID:', product.id, ')');

    // 6. Создание черновика бронирования клиентом
    console.log('\n6️⃣ Создание черновика бронирования...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfterTomorrow = new Date();
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);

    const draftResponse = await axios.post(`${API_BASE}/bookings/draft`, {
      productId: product.id,
      startDate: tomorrow.toISOString().split('T')[0],
      endDate: dayAfterTomorrow.toISOString().split('T')[0],
      quantity: 1,
      notes: 'Полный цикл тестирования'
    }, {
      headers: {
        'Authorization': `Bearer ${clientToken}`
      }
    });

    if (draftResponse.data.success) {
      console.log('✅ Черновик бронирования создан:', draftResponse.data.booking.id);
      console.log('📋 Стоимость:', draftResponse.data.booking.total_amount, '₽');
      console.log('📋 Залог:', draftResponse.data.booking.deposit_amount, '₽');
    } else {
      console.log('❌ Ошибка создания черновика:', draftResponse.data.error);
      return;
    }

    // 7. Отправка бронирования продавцу
    console.log('\n7️⃣ Отправка бронирования продавцу...');
    const submitResponse = await axios.post(`${API_BASE}/bookings/${draftResponse.data.booking.id}/submit`, {}, {
      headers: {
        'Authorization': `Bearer ${clientToken}`
      }
    });

    if (submitResponse.data.success) {
      console.log('✅ Бронирование отправлено продавцу');
    } else {
      console.log('❌ Ошибка отправки:', submitResponse.data.error);
      return;
    }

    // 8. Проверка списка бронирований продавца
    console.log('\n8️⃣ Проверка списка бронирований продавца...');
    const sellerBookingsResponse = await axios.get(`${API_BASE}/bookings?role=seller`, {
      headers: {
        'Authorization': `Bearer ${sellerToken}`
      }
    });

    if (sellerBookingsResponse.data.success) {
      console.log('✅ Бронирования продавца получены:', sellerBookingsResponse.data.bookings.length);
      const pendingBooking = sellerBookingsResponse.data.bookings.find(b => b.status === 'pending');
      if (pendingBooking) {
        console.log('📋 Найдено ожидающее бронирование:', pendingBooking.id);
      }
    }

    // 9. Подтверждение бронирования продавцом
    console.log('\n9️⃣ Подтверждение бронирования продавцом...');
    const confirmResponse = await axios.post(`${API_BASE}/bookings/${draftResponse.data.booking.id}/confirm`, {}, {
      headers: {
        'Authorization': `Bearer ${sellerToken}`
      }
    });

    if (confirmResponse.data.success) {
      console.log('✅ Бронирование подтверждено продавцом');
    } else {
      console.log('❌ Ошибка подтверждения:', confirmResponse.data.error);
      return;
    }

    // 10. Финальная проверка статуса
    console.log('\n🔟 Финальная проверка статуса...');
    const finalBookingsResponse = await axios.get(`${API_BASE}/bookings`, {
      headers: {
        'Authorization': `Bearer ${clientToken}`
      }
    });

    if (finalBookingsResponse.data.success) {
      const confirmedBooking = finalBookingsResponse.data.bookings.find(b => b.status === 'confirmed');
      if (confirmedBooking) {
        console.log('✅ Бронирование подтверждено!');
        console.log('📋 Статус:', confirmedBooking.status);
        console.log('📋 Товар:', confirmedBooking.product_title);
        console.log('📋 Даты:', confirmedBooking.start_date, '-', confirmedBooking.end_date);
        console.log('📋 Стоимость:', confirmedBooking.total_amount, '₽');
        console.log('📋 Продавец:', confirmedBooking.seller_first_name, confirmedBooking.seller_last_name);
      }
    }

    // 11. Тест отмены бронирования
    console.log('\n1️⃣1️⃣ Тест отмены бронирования...');
    const cancelResponse = await axios.post(`${API_BASE}/bookings/${draftResponse.data.booking.id}/cancel`, {
      reason: 'Тестовая отмена'
    }, {
      headers: {
        'Authorization': `Bearer ${clientToken}`
      }
    });

    if (cancelResponse.data.success) {
      console.log('✅ Бронирование отменено');
    } else {
      console.log('❌ Ошибка отмены:', cancelResponse.data.error);
    }

    console.log('\n🎉 Полный цикл тестирования системы бронирования завершен успешно!');

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('📊 Статус ответа:', error.response.status);
    }
  }
}

testFullBookingCycle(); 