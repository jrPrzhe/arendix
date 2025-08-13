const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testSellerBookings() {
  try {
    console.log('🧪 Тестирование функционала бронирований продавца...\n');

    // 1. Регистрация продавца
    console.log('1️⃣ Регистрация продавца...');
    const sellerEmail = `seller-test-${Date.now()}@example.com`;
    
    await axios.post(`${API_BASE}/auth/register`, {
      email: sellerEmail,
      password: 'password123',
      first_name: 'Test',
      last_name: 'Seller',
      role: 'seller'
    });

    // 2. Логин продавца
    const sellerLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: sellerEmail,
      password: 'password123'
    });
    const sellerToken = sellerLoginResponse.data.token;
    console.log('✅ Продавец залогинен');

    // 3. Создание товара продавцом
    console.log('\n2️⃣ Создание товара продавцом...');
    const createProductResponse = await axios.post(`${API_BASE}/seller/products`, {
      title: 'Тестовый товар для бронирования',
      description: 'Описание тестового товара',
      price_per_day: 1000,
      category_id: '17aef2e8-27f3-48d7-ae88-bd20c4b8843c', // Свадебный декор
      pickup_address: 'Москва, ул. Тестовая, 123',
      deposit_amount: 500
    }, {
      headers: { 'Authorization': `Bearer ${sellerToken}` }
    });

    if (createProductResponse.data.success) {
      console.log('✅ Товар создан');
    } else {
      console.log('❌ Ошибка создания товара:', createProductResponse.data.error);
      return;
    }

    // 4. Регистрация клиента
    console.log('\n3️⃣ Регистрация клиента...');
    const clientEmail = `client-test-${Date.now()}@example.com`;
    
    await axios.post(`${API_BASE}/auth/register`, {
      email: clientEmail,
      password: 'password123',
      first_name: 'Test',
      last_name: 'Client',
      role: 'client'
    });

    // 5. Логин клиента
    const clientLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: clientEmail,
      password: 'password123'
    });
    const clientToken = clientLoginResponse.data.token;
    console.log('✅ Клиент залогинен');

    // 6. Получение созданного товара
    console.log('\n4️⃣ Получение созданного товара...');
    const productsResponse = await axios.get(`${API_BASE}/products`);
    let ourProduct = productsResponse.data.products.find(p => 
      p.title === 'Тестовый товар для бронирования'
    );
    
    if (!ourProduct) {
      console.log('📋 Товар не найден в общем списке, получаем товары продавца...');
      const sellerProductsResponse = await axios.get(`${API_BASE}/seller/products`, {
        headers: { 'Authorization': `Bearer ${sellerToken}` }
      });
      
      if (sellerProductsResponse.data.success) {
        ourProduct = sellerProductsResponse.data.products.find(p => 
          p.title === 'Тестовый товар для бронирования'
        );
      }
    }
    
    if (!ourProduct) {
      console.log('❌ Товар не найден');
      return;
    }
    console.log('✅ Товар найден:', ourProduct.id);

    // 7. Создание бронирования клиентом
    console.log('\n5️⃣ Создание бронирования клиентом...');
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
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (draftResponse.data.success) {
      console.log('✅ Черновик бронирования создан:', draftResponse.data.booking.id);
    } else {
      console.log('❌ Ошибка создания черновика:', draftResponse.data.error);
      return;
    }

    // 8. Отправка бронирования продавцу
    console.log('\n6️⃣ Отправка бронирования продавцу...');
    const submitResponse = await axios.post(`${API_BASE}/bookings/${draftResponse.data.booking.id}/submit`, {}, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (submitResponse.data.success) {
      console.log('✅ Бронирование отправлено продавцу');
    } else {
      console.log('❌ Ошибка отправки:', submitResponse.data.error);
      return;
    }

    // 9. Проверка списка бронирований продавца
    console.log('\n7️⃣ Проверка списка бронирований продавца...');
    const sellerBookingsResponse = await axios.get(`${API_BASE}/bookings?role=seller`, {
      headers: { 'Authorization': `Bearer ${sellerToken}` }
    });

    if (sellerBookingsResponse.data.success) {
      console.log('✅ Бронирования продавца получены:', sellerBookingsResponse.data.bookings.length);
      const pendingBooking = sellerBookingsResponse.data.bookings.find(b => b.status === 'pending');
      if (pendingBooking) {
        console.log('📋 Найдено ожидающее бронирование:', pendingBooking.id);
        console.log('📋 Товар:', pendingBooking.product_title);
        console.log('📋 Клиент:', pendingBooking.client_first_name, pendingBooking.client_last_name);
      }
    }

    // 10. Подтверждение бронирования продавцом
    console.log('\n8️⃣ Подтверждение бронирования продавцом...');
    const confirmResponse = await axios.post(`${API_BASE}/bookings/${draftResponse.data.booking.id}/confirm`, {}, {
      headers: { 'Authorization': `Bearer ${sellerToken}` }
    });

    if (confirmResponse.data.success) {
      console.log('✅ Бронирование подтверждено продавцом');
    } else {
      console.log('❌ Ошибка подтверждения:', confirmResponse.data.error);
      return;
    }

    // 11. Финальная проверка
    console.log('\n9️⃣ Финальная проверка...');
    const finalBookingsResponse = await axios.get(`${API_BASE}/bookings?role=seller`, {
      headers: { 'Authorization': `Bearer ${sellerToken}` }
    });

    if (finalBookingsResponse.data.success) {
      const confirmedBooking = finalBookingsResponse.data.bookings.find(b => b.status === 'confirmed');
      if (confirmedBooking) {
        console.log('✅ Бронирование подтверждено!');
        console.log('📋 Статус:', confirmedBooking.status);
        console.log('📋 Товар:', confirmedBooking.product_title);
        console.log('📋 Клиент:', confirmedBooking.client_first_name, confirmedBooking.client_last_name);
        console.log('📋 Стоимость:', confirmedBooking.total_amount, '₽');
      }
    }

    console.log('\n🎉 Тестирование функционала бронирований продавца завершено успешно!');

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('📊 Статус ответа:', error.response.status);
    }
  }
}

testSellerBookings(); 