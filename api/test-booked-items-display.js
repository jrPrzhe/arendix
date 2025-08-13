const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

// Тестовые данные
const testData = {
  // Создаем товар с количеством 1000
  product: {
    title: 'Тестовый товар с количеством',
    description: 'Товар для тестирования отображения забронированных товаров',
    price_per_day: 1000,
    quantity: 1000,
    available_quantity: 1000,
    category_id: null,
    pickup_address: 'Москва, ул. Тестовая, 1',
    deposit_amount: 5000
  },
  
  // Создаем несколько бронирований
  bookings: [
    {
      quantity: 120,
      start_date: '2024-08-10',
      end_date: '2024-08-15',
      status: 'confirmed'
    },
    {
      quantity: 80,
      start_date: '2024-08-20',
      end_date: '2024-08-25',
      status: 'in_progress'
    },
    {
      quantity: 50,
      start_date: '2024-09-01',
      end_date: '2024-09-05',
      status: 'confirmed'
    }
  ]
};

async function createTestProduct() {
  try {
    console.log('🔧 Создание тестового товара...');
    
    // Сначала получаем токен продавца
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'seller@arenda.com',
      password: 'seller123'
    });
    
    const token = loginResponse.data.token;
    
    // Создаем товар
    const productResponse = await axios.post(`${API_BASE_URL}/products`, testData.product, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const productId = productResponse.data.product.id;
    console.log(`✅ Товар создан с ID: ${productId}`);
    
    return { productId, token };
  } catch (error) {
    console.error('❌ Ошибка создания товара:', error.response?.data || error.message);
    throw error;
  }
}

async function createTestBookings(productId, sellerToken) {
  try {
    console.log('🔧 Создание тестовых бронирований...');
    
    // Получаем токен клиента
    const clientLoginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'client@arenda.com',
      password: 'client123'
    });
    
    const clientToken = clientLoginResponse.data.token;
    
    // Получаем информацию о товаре для расчета стоимости
    const productResponse = await axios.get(`${API_BASE_URL}/products/${productId}`);
    const product = productResponse.data.product;
    
    for (let i = 0; i < testData.bookings.length; i++) {
      const booking = testData.bookings[i];
      
      // Рассчитываем количество дней и стоимость
      const startDate = new Date(booking.start_date);
      const endDate = new Date(booking.end_date);
      const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
      const totalAmount = product.price_per_day * totalDays * booking.quantity;
      
      // Создаем бронирование
      const bookingData = {
        productId: productId,
        startDate: booking.start_date,
        endDate: booking.end_date,
        quantity: booking.quantity,
        notes: `Тестовое бронирование ${i + 1}`
      };
      
      const bookingResponse = await axios.post(`${API_BASE_URL}/bookings/draft`, bookingData, {
        headers: { Authorization: `Bearer ${clientToken}` }
      });
      
      const bookingId = bookingResponse.data.booking.id;
      console.log(`✅ Бронирование ${i + 1} создано с ID: ${bookingId}`);
      
      // Если статус должен быть confirmed или in_progress, обновляем его
      if (booking.status !== 'pending') {
        const updateData = {
          status: booking.status,
          totalAmount: totalAmount,
          dailyRate: product.price_per_day
        };
        
        if (booking.status === 'confirmed') {
          updateData.confirmedAt = new Date().toISOString();
        } else if (booking.status === 'in_progress') {
          updateData.confirmedAt = new Date().toISOString();
          updateData.startedAt = new Date().toISOString();
        }
        
        await axios.put(`${API_BASE_URL}/bookings/${bookingId}`, updateData, {
          headers: { Authorization: `Bearer ${sellerToken}` }
        });
        
        console.log(`✅ Статус бронирования ${i + 1} обновлен на: ${booking.status}`);
      }
    }
    
    return productId;
  } catch (error) {
    console.error('❌ Ошибка создания бронирований:', error.response?.data || error.message);
    throw error;
  }
}

async function testProductDisplay(productId) {
  try {
    console.log('🔧 Тестирование отображения товара...');
    
    // Получаем информацию о товаре
    const response = await axios.get(`${API_BASE_URL}/products/${productId}`);
    const product = response.data.product;
    
    console.log('\n📊 Информация о товаре:');
    console.log(`Название: ${product.title}`);
    console.log(`Общее количество: ${product.quantity} шт.`);
    console.log(`Доступно сейчас: ${product.available_quantity} шт.`);
    console.log(`Забронировано: ${product.total_booked_quantity} шт.`);
    
    if (product.booked_items && product.booked_items.length > 0) {
      console.log('\n📅 Забронированные товары:');
      product.booked_items.forEach((item, index) => {
        console.log(`${index + 1}. ${item.booked_quantity} шт. - ${item.start_date} до ${item.end_date} (${item.status})`);
      });
    } else {
      console.log('\n📅 Нет забронированных товаров');
    }
    
    // Проверяем расчеты
    const expectedBooked = testData.bookings.reduce((sum, booking) => sum + booking.quantity, 0);
    const expectedAvailable = product.quantity - expectedBooked;
    
    console.log('\n✅ Проверка расчетов:');
    console.log(`Ожидаемое забронированное количество: ${expectedBooked} шт.`);
    console.log(`Фактическое забронированное количество: ${product.total_booked_quantity} шт.`);
    console.log(`Ожидаемое доступное количество: ${expectedAvailable} шт.`);
    console.log(`Фактическое доступное количество: ${product.available_quantity} шт.`);
    
    if (product.total_booked_quantity === expectedBooked && product.available_quantity === expectedAvailable) {
      console.log('✅ Расчеты корректны!');
    } else {
      console.log('❌ Ошибка в расчетах!');
    }
    
    return product;
  } catch (error) {
    console.error('❌ Ошибка тестирования отображения:', error.response?.data || error.message);
    throw error;
  }
}

async function runTest() {
  try {
    console.log('🚀 Запуск теста отображения забронированных товаров...\n');
    
    // Создаем тестовый товар
    const { productId, sellerToken } = await createTestProduct();
    
    // Создаем тестовые бронирования
    await createTestBookings(productId, sellerToken);
    
    // Тестируем отображение
    await testProductDisplay(productId);
    
    console.log('\n🎉 Тест завершен успешно!');
    console.log(`\n📱 Для проверки в браузере откройте: http://localhost:3000/product/${productId}`);
    
  } catch (error) {
    console.error('\n❌ Тест завершился с ошибкой:', error.message);
    process.exit(1);
  }
}

// Запускаем тест
runTest(); 