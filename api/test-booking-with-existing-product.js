const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testBookingWithExistingProduct() {
  try {
    console.log('🧪 Тестирование бронирования с существующим товаром...\n');

    // 1. Регистрация клиента
    console.log('1️⃣ Регистрация клиента...');
    const clientEmail = `booking-client-${Date.now()}@example.com`;
    
    await axios.post(`${API_BASE}/auth/register`, {
      email: clientEmail,
      password: 'password123',
      first_name: 'Booking',
      last_name: 'Client',
      role: 'client'
    });

    // 2. Логин клиента
    const clientLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: clientEmail,
      password: 'password123'
    });
    const clientToken = clientLoginResponse.data.token;
    console.log('✅ Клиент залогинен');

    // 3. Получение существующего активного товара
    console.log('\n2️⃣ Получение существующего товара...');
    const productsResponse = await axios.get(`${API_BASE}/products`);
    
    if (!productsResponse.data.products || productsResponse.data.products.length === 0) {
      console.log('❌ Нет доступных товаров');
      return;
    }

    const product = productsResponse.data.products[0];
    console.log('✅ Выбран товар:', product.title, '(ID:', product.id, ')');
    console.log('📋 Статус товара:', product.status);
    console.log('📋 Продавец:', product.seller_id);

    // 4. Создание бронирования
    console.log('\n3️⃣ Создание бронирования...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfterTomorrow = new Date();
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);

    const draftResponse = await axios.post(`${API_BASE}/bookings/draft`, {
      productId: product.id,
      startDate: tomorrow.toISOString().split('T')[0],
      endDate: dayAfterTomorrow.toISOString().split('T')[0],
      quantity: 1,
      notes: 'Тестовое бронирование с существующим товаром'
    }, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (draftResponse.data.success) {
      console.log('✅ Черновик бронирования создан:', draftResponse.data.booking.id);
      console.log('📋 Стоимость:', draftResponse.data.booking.total_amount, '₽');
    } else {
      console.log('❌ Ошибка создания черновика:', draftResponse.data.error);
      return;
    }

    // 5. Отправка бронирования продавцу
    console.log('\n4️⃣ Отправка бронирования продавцу...');
    const submitResponse = await axios.post(`${API_BASE}/bookings/${draftResponse.data.booking.id}/submit`, {}, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (submitResponse.data.success) {
      console.log('✅ Бронирование отправлено продавцу');
    } else {
      console.log('❌ Ошибка отправки:', submitResponse.data.error);
      return;
    }

    // 6. Проверка списка бронирований клиента
    console.log('\n5️⃣ Проверка списка бронирований клиента...');
    const clientBookingsResponse = await axios.get(`${API_BASE}/bookings`, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (clientBookingsResponse.data.success) {
      console.log('✅ Бронирования клиента получены:', clientBookingsResponse.data.bookings.length);
      const pendingBooking = clientBookingsResponse.data.bookings.find(b => b.status === 'pending');
      if (pendingBooking) {
        console.log('📋 Найдено ожидающее бронирование:', pendingBooking.id);
        console.log('📋 Товар:', pendingBooking.product_title);
        console.log('📋 Статус:', pendingBooking.status);
      }
    }

    console.log('\n🎉 Тестирование завершено успешно!');
    console.log('📋 Теперь продавец может подтвердить бронирование в своем личном кабинете');

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('📊 Статус ответа:', error.response.status);
    }
  }
}

testBookingWithExistingProduct(); 