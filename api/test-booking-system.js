const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testBookingSystem() {
  try {
    console.log('🧪 Тестирование системы бронирования...\n');

    // 1. Регистрация клиента
    console.log('1️⃣ Регистрация клиента...');
    const clientEmail = `booking-test-${Date.now()}@example.com`;
    
    const clientRegisterResponse = await axios.post(`${API_BASE}/auth/register`, {
      email: clientEmail,
      password: 'password123',
      first_name: 'Booking',
      last_name: 'TestClient',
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
    const sellerEmail = `seller-booking-${Date.now()}@example.com`;
    
    const sellerRegisterResponse = await axios.post(`${API_BASE}/auth/register`, {
      email: sellerEmail,
      password: 'password123',
      first_name: 'Booking',
      last_name: 'TestSeller',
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

    // 5. Создание товара продавцом
    console.log('\n5️⃣ Создание товара продавцом...');
    const productResponse = await axios.post(`${API_BASE}/seller/products`, {
      title: 'Тестовый товар для бронирования',
      description: 'Описание тестового товара',
      price_per_day: 1000,
      category_id: '550e8400-e29b-41d4-a716-446655440000', // Используем существующую категорию
      pickup_address: 'Москва, ул. Тестовая, 1',
      deposit_amount: 500
    }, {
      headers: {
        'Authorization': `Bearer ${sellerToken}`
      }
    });

    if (productResponse.data.success) {
      console.log('✅ Товар создан');
    } else {
      console.log('❌ Ошибка создания товара:', productResponse.data.error);
      return;
    }

    // 6. Получение списка товаров для поиска нашего товара
    console.log('\n6️⃣ Поиск созданного товара...');
    const productsResponse = await axios.get(`${API_BASE}/products`);
    const products = productsResponse.data.products;
    const ourProduct = products.find(p => p.title === 'Тестовый товар для бронирования');
    
    if (!ourProduct) {
      console.log('❌ Товар не найден в списке');
      return;
    }

    console.log('✅ Товар найден:', ourProduct.id);

    // 7. Создание черновика бронирования клиентом
    console.log('\n7️⃣ Создание черновика бронирования...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfterTomorrow = new Date();
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);

    const draftResponse = await axios.post(`${API_BASE}/bookings/draft`, {
      productId: ourProduct.id,
      startDate: tomorrow.toISOString().split('T')[0],
      endDate: dayAfterTomorrow.toISOString().split('T')[0],
      quantity: 1,
      notes: 'Тестовое бронирование'
    }, {
      headers: {
        'Authorization': `Bearer ${clientToken}`
      }
    });

    if (draftResponse.data.success) {
      console.log('✅ Черновик бронирования создан:', draftResponse.data.booking.id);
      const bookingId = draftResponse.data.booking.id;
      console.log('📋 Стоимость:', draftResponse.data.booking.total_amount, '₽');
      console.log('📋 Залог:', draftResponse.data.booking.deposit_amount, '₽');
    } else {
      console.log('❌ Ошибка создания черновика:', draftResponse.data.error);
      return;
    }

    // 8. Проверка списка бронирований клиента
    console.log('\n8️⃣ Проверка списка бронирований клиента...');
    const clientBookingsResponse = await axios.get(`${API_BASE}/bookings`, {
      headers: {
        'Authorization': `Bearer ${clientToken}`
      }
    });

    if (clientBookingsResponse.data.success) {
      console.log('✅ Бронирования клиента получены:', clientBookingsResponse.data.bookings.length);
      const draftBooking = clientBookingsResponse.data.bookings.find(b => b.status === 'draft');
      if (draftBooking) {
        console.log('📋 Найден черновик:', draftBooking.id);
      }
    }

    // 9. Отправка бронирования продавцу
    console.log('\n9️⃣ Отправка бронирования продавцу...');
    const submitResponse = await axios.post(`${API_BASE}/bookings/${draftResponse.data.booking.id}/submit`, {}, {
      headers: {
        'Authorization': `Bearer ${clientToken}`
      }
    });

    if (submitResponse.data.success) {
      console.log('✅ Бронирование отправлено продавцу');
    } else {
      console.log('❌ Ошибка отправки:', submitResponse.data.error);
    }

    // 10. Проверка списка бронирований продавца
    console.log('\n🔟 Проверка списка бронирований продавца...');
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

    // 11. Подтверждение бронирования продавцом
    console.log('\n1️⃣1️⃣ Подтверждение бронирования продавцом...');
    const confirmResponse = await axios.post(`${API_BASE}/bookings/${draftResponse.data.booking.id}/confirm`, {}, {
      headers: {
        'Authorization': `Bearer ${sellerToken}`
      }
    });

    if (confirmResponse.data.success) {
      console.log('✅ Бронирование подтверждено продавцом');
    } else {
      console.log('❌ Ошибка подтверждения:', confirmResponse.data.error);
    }

    // 12. Финальная проверка статуса
    console.log('\n1️⃣2️⃣ Финальная проверка статуса...');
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
      }
    }

    console.log('\n🎉 Тестирование системы бронирования завершено успешно!');

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('📊 Статус ответа:', error.response.status);
    }
  }
}

testBookingSystem(); 