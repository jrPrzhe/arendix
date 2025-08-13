const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testChatCreation() {
  try {
    console.log('🚀 Тестирование создания чата...\n');

    // 1. Регистрация клиента
    console.log('📝 Регистрация клиента...');
    await axios.post(`${API_BASE}/auth/register`, {
      email: 'testclient@test.com',
      password: 'password123',
      first_name: 'Test',
      last_name: 'Client',
      role: 'client'
    });
    console.log('✅ Клиент зарегистрирован');

    // 2. Регистрация продавца
    console.log('📝 Регистрация продавца...');
    await axios.post(`${API_BASE}/auth/register`, {
      email: 'testseller@test.com',
      password: 'password123',
      first_name: 'Test',
      last_name: 'Seller',
      role: 'seller'
    });
    console.log('✅ Продавец зарегистрирован');

    // 3. Вход клиента
    console.log('🔐 Вход клиента...');
    const clientResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'testclient@test.com',
      password: 'password123'
    });
    const clientToken = clientResponse.data.token;
    console.log('✅ Клиент вошел в систему');

    // 4. Вход продавца
    console.log('🔐 Вход продавца...');
    const sellerResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'testseller@test.com',
      password: 'password123'
    });
    const sellerToken = sellerResponse.data.token;
    console.log('✅ Продавец вошел в систему');

    // 5. Создание товара
    console.log('📦 Создание товара...');
    const productResponse = await axios.post(`${API_BASE}/seller/products`, {
      title: 'Тестовый товар',
      description: 'Описание товара',
      price_per_day: 1000,
      deposit_amount: 5000,
      category_id: 1
    }, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    const productId = productResponse.data.product.id;
    console.log('✅ Товар создан:', productId);

    // 6. Создание бронирования
    console.log('📅 Создание бронирования...');
    const bookingResponse = await axios.post(`${API_BASE}/bookings/draft`, {
      productId: productId,
      startDate: '2025-08-10',
      endDate: '2025-08-15',
      quantity: 1,
      notes: 'Тестовое бронирование'
    }, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    const bookingId = bookingResponse.data.booking.id;
    console.log('✅ Бронирование создано:', bookingId);

    // 7. Проверка чатов
    console.log('💬 Проверка чатов...');
    const chatsResponse = await axios.get(`${API_BASE}/messages/chats`, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    console.log('✅ Чаты получены:', chatsResponse.data.chats);

    // 8. Инициация чата
    console.log('💬 Инициация чата...');
    const chatResponse = await axios.post(`${API_BASE}/messages/initiate/${productId}`, {}, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    console.log('✅ Чат инициирован:', chatResponse.data.chat);

    console.log('\n✅ Все тесты прошли успешно!');

  } catch (error) {
    if (error.response?.data?.error?.includes('уже существует')) {
      console.log('ℹ️ Пользователь уже существует, продолжаем...');
    } else {
      console.error('❌ Ошибка:', error.response?.data?.error || error.message);
    }
  }
}

testChatCreation(); 