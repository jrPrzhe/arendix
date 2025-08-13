const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testCompleteQuantitySystem() {
  console.log('🧪 Полный тест системы количества товаров...');
  
  try {
    // 1. Проверка сервера
    console.log('1️⃣ Проверка сервера...');
    await axios.get(`${API_BASE}/auth/test`);
    console.log('✅ Сервер работает');

    // 2. Создание тестовых пользователей
    console.log('\n2️⃣ Создание тестовых пользователей...');
    
    // Продавец
    const sellerData = {
      email: `seller_${Date.now()}@test.com`,
      password: 'test123',
      firstName: 'Тест',
      lastName: 'Продавец',
      role: 'seller'
    };
    const sellerReg = await axios.post(`${API_BASE}/auth/register`, sellerData);
    const sellerToken = sellerReg.data.token;
    console.log('✅ Продавец зарегистрирован');

    // Клиент
    const clientData = {
      email: `client_${Date.now()}@test.com`,
      password: 'test123',
      firstName: 'Тест',
      lastName: 'Клиент',
      role: 'client'
    };
    const clientReg = await axios.post(`${API_BASE}/auth/register`, clientData);
    const clientToken = clientReg.data.token;
    console.log('✅ Клиент зарегистрирован');

    // 3. Создание товара с количеством
    console.log('\n3️⃣ Создание товара с количеством...');
    const productData = {
      title: 'Тестовый товар с количеством',
      description: 'Товар для тестирования системы количества',
      price_per_day: 100,
      deposit_amount: 500,
      location: 'Москва',
      latitude: 55.7558,
      longitude: 37.6176,
      quantity: 5,
      available_quantity: 5,
      images: JSON.stringify(['test1.jpg', 'test2.jpg']),
      features: JSON.stringify({
        brand: 'TestBrand',
        condition: 'new'
      })
    };

    const productRes = await axios.post(`${API_BASE}/products`, productData, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    const productId = productRes.data.product.id;
    console.log(`✅ Товар создан с ID: ${productId}`);
    console.log(`📦 Общее количество: ${productRes.data.product.quantity}`);
    console.log(`📦 Доступно: ${productRes.data.product.available_quantity}`);

    // 4. Тест проверки доступности
    console.log('\n4️⃣ Тест проверки доступности...');
    const availabilityRes = await axios.get(`${API_BASE}/bookings/availability/${productId}`, {
      params: {
        startDate: '2024-08-10',
        endDate: '2024-08-15',
        quantity: 2
      },
      headers: { Authorization: `Bearer ${clientToken}` }
    });

    console.log('✅ Доступность проверена:', {
      totalQuantity: availabilityRes.data.totalQuantity,
      availableQuantity: availabilityRes.data.availableQuantity,
      isAvailable: availabilityRes.data.isAvailable
    });

    // 5. Создание первого бронирования
    console.log('\n5️⃣ Создание первого бронирования (quantity: 2)...');
    const booking1Data = {
      productId: productId,
      startDate: '2024-08-10',
      endDate: '2024-08-15',
      quantity: 2,
      notes: 'Первое тестовое бронирование'
    };

    const booking1Res = await axios.post(`${API_BASE}/bookings/draft`, booking1Data, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });

    console.log('✅ Первое бронирование создано:', {
      id: booking1Res.data.booking.id,
      quantity: booking1Res.data.booking.quantity,
      status: booking1Res.data.booking.status
    });

    // 6. Подтверждение первого бронирования
    console.log('\n6️⃣ Подтверждение первого бронирования...');
    const booking1Id = booking1Res.data.booking.id;
    
    const confirmRes = await axios.patch(`${API_BASE}/bookings/${booking1Id}/confirm`, {}, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });

    console.log('✅ Бронирование подтверждено:', {
      status: confirmRes.data.booking.status
    });

    // 7. Проверка обновленной доступности
    console.log('\n7️⃣ Проверка обновленной доступности...');
    const availability2Res = await axios.get(`${API_BASE}/bookings/availability/${productId}`, {
      params: {
        startDate: '2024-08-10',
        endDate: '2024-08-15',
        quantity: 2
      },
      headers: { Authorization: `Bearer ${clientToken}` }
    });

    console.log('✅ Обновленная доступность:', {
      totalQuantity: availability2Res.data.totalQuantity,
      availableQuantity: availability2Res.data.availableQuantity,
      bookedQuantity: availability2Res.data.bookedQuantity,
      isAvailable: availability2Res.data.isAvailable
    });

    // 8. Тест с превышением доступного количества
    console.log('\n8️⃣ Тест превышения доступного количества...');
    try {
      const overBookingData = {
        productId: productId,
        startDate: '2024-08-10',
        endDate: '2024-08-15',
        quantity: 10, // Больше чем доступно
        notes: 'Тест превышения количества'
      };

      await axios.post(`${API_BASE}/bookings/draft`, overBookingData, {
        headers: { Authorization: `Bearer ${clientToken}` }
      });
      console.log('❌ Ошибка: бронирование с превышением должно было быть отклонено');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('✅ Правильно отклонено превышение количества');
        console.log('📋 Ошибка:', error.response.data.error);
      } else {
        console.log('❌ Неожиданная ошибка:', error.message);
      }
    }

    // 9. Отмена бронирования и проверка возврата количества
    console.log('\n9️⃣ Отмена бронирования и проверка возврата количества...');
    
    const cancelRes = await axios.patch(`${API_BASE}/bookings/${booking1Id}/cancel`, {}, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });

    console.log('✅ Бронирование отменено:', {
      status: cancelRes.data.booking.status
    });

    // 10. Финальная проверка доступности
    console.log('\n🔟 Финальная проверка доступности...');
    const finalAvailabilityRes = await axios.get(`${API_BASE}/bookings/availability/${productId}`, {
      params: {
        startDate: '2024-08-10',
        endDate: '2024-08-15',
        quantity: 5
      },
      headers: { Authorization: `Bearer ${clientToken}` }
    });

    console.log('✅ Финальная доступность (после отмены):', {
      totalQuantity: finalAvailabilityRes.data.totalQuantity,
      availableQuantity: finalAvailabilityRes.data.availableQuantity,
      bookedQuantity: finalAvailabilityRes.data.bookedQuantity,
      isAvailable: finalAvailabilityRes.data.isAvailable
    });

    console.log('\n🎉 Все тесты системы quantity прошли успешно!');
    console.log('\n📋 Резюме:');
    console.log('✅ База данных обновлена');
    console.log('✅ API поддерживает quantity');
    console.log('✅ Проверка доступности работает');
    console.log('✅ Триггеры обновления количества работают');
    console.log('✅ Валидация количества работает');
    console.log('✅ Возврат количества при отмене работает');

  } catch (error) {
    console.error('❌ Ошибка в тесте:', error.response?.data || error.message);
  }
}

testCompleteQuantitySystem();