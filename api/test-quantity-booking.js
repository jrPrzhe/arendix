const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testQuantityBooking() {
  console.log('🧪 Тест системы бронирования с количеством...');
  
  try {
    // 1. Проверка сервера
    console.log('1️⃣ Проверка сервера...');
    await axios.get(`${API_BASE}/auth/test`);
    console.log('✅ Сервер работает');

    // 2. Регистрация клиента
    console.log('\n2️⃣ Регистрация клиента...');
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

    // 3. Получение товаров
    console.log('\n3️⃣ Получение товаров...');
    const productsRes = await axios.get(`${API_BASE}/products`);
    
    if (productsRes.data.products.length === 0) {
      console.log('❌ Нет товаров для тестирования');
      return;
    }
    
    const product = productsRes.data.products[0];
    console.log(`✅ Найден товар: ${product.title}`);
    console.log(`📦 Количество: ${product.quantity || 'не указано'}`);
    console.log(`📦 Доступно: ${product.available_quantity || 'не указано'}`);

    // 4. Создание бронирования с количеством
    console.log('\n4️⃣ Создание бронирования с количеством...');
    const bookingData = {
      productId: product.id,
      startDate: '2024-08-10',
      endDate: '2024-08-15',
      quantity: 2,
      notes: 'Тест бронирования с количеством'
    };

    const bookingRes = await axios.post(`${API_BASE}/bookings/draft`, bookingData, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });

    console.log('✅ Черновик бронирования создан:', {
      id: bookingRes.data.booking.id,
      quantity: bookingRes.data.booking.quantity,
      totalAmount: bookingRes.data.booking.total_amount
    });

    // 5. Проверка доступности товара
    console.log('\n5️⃣ Проверка доступности товара...');
    const availabilityRes = await axios.get(`${API_BASE}/bookings/availability/${product.id}`, {
      params: {
        startDate: '2024-08-10',
        endDate: '2024-08-15',
        quantity: 1
      },
      headers: { Authorization: `Bearer ${clientToken}` }
    });

    console.log('✅ Информация о доступности:', {
      totalQuantity: availabilityRes.data.totalQuantity,
      availableQuantity: availabilityRes.data.availableQuantity,
      isAvailable: availabilityRes.data.isAvailable
    });

    // 6. Тест с превышением количества
    console.log('\n6️⃣ Тест бронирования с превышением количества...');
    try {
      const overBookingData = {
        productId: product.id,
        startDate: '2024-08-10',
        endDate: '2024-08-15',
        quantity: 999, // Превышаем доступное количество
        notes: 'Тест превышения количества'
      };

      await axios.post(`${API_BASE}/bookings/draft`, overBookingData, {
        headers: { Authorization: `Bearer ${clientToken}` }
      });
      console.log('❌ Ошибка: бронирование с превышением количества должно было быть отклонено');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('✅ Правильно отклонено бронирование с превышением количества');
        console.log('📋 Ошибка:', error.response.data.error);
      } else {
        console.log('❌ Неожиданная ошибка:', error.message);
      }
    }

    console.log('\n🎉 Тест системы quantity завершен успешно!');

  } catch (error) {
    console.error('❌ Ошибка в тесте:', error.response?.data || error.message);
  }
}

testQuantityBooking();