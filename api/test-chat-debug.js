const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testChatDebug() {
  try {
    console.log('🔍 Тестирование чата...\n');
    
    // 1. Регистрация клиента
    console.log('1. Регистрация клиента...');
    await axios.post(`${API_BASE}/auth/register`, {
      email: 'testclient@test.com',
      password: 'password123',
      first_name: 'Test',
      last_name: 'Client',
      role: 'client'
    });
    console.log('✅ Клиент зарегистрирован');
    
    // 2. Регистрация продавца
    console.log('2. Регистрация продавца...');
    await axios.post(`${API_BASE}/auth/register`, {
      email: 'testseller@test.com',
      password: 'password123',
      first_name: 'Test',
      last_name: 'Seller',
      role: 'seller'
    });
    console.log('✅ Продавец зарегистрирован');
    
    // 3. Вход клиента
    console.log('3. Вход клиента...');
    const clientResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'testclient@test.com',
      password: 'password123'
    });
    const clientToken = clientResponse.data.token;
    console.log('✅ Клиент вошел в систему');
    
    // 4. Вход продавца
    console.log('4. Вход продавца...');
    const sellerResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'testseller@test.com',
      password: 'password123'
    });
    const sellerToken = sellerResponse.data.token;
    console.log('✅ Продавец вошел в систему');
    
    // 5. Создание товара
    console.log('5. Создание товара...');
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
    
    // 6. Проверка чатов клиента (должно быть пусто)
    console.log('6. Проверка чатов клиента (до бронирования)...');
    const chatsBeforeResponse = await axios.get(`${API_BASE}/messages/chats`, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    console.log('Чаты до бронирования:', chatsBeforeResponse.data.chats);
    
    // 7. Создание бронирования
    console.log('7. Создание бронирования...');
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
    
    // 8. Проверка чатов клиента (должен появиться чат)
    console.log('8. Проверка чатов клиента (после бронирования)...');
    const chatsAfterResponse = await axios.get(`${API_BASE}/messages/chats`, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    console.log('Чаты после бронирования:', chatsAfterResponse.data.chats);
    
    // 9. Проверка чатов продавца
    console.log('9. Проверка чатов продавца...');
    const sellerChatsResponse = await axios.get(`${API_BASE}/messages/chats`, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    console.log('Чаты продавца:', sellerChatsResponse.data.chats);
    
    // 10. Проверка непрочитанных сообщений
    console.log('10. Проверка непрочитанных сообщений...');
    const unreadResponse = await axios.get(`${API_BASE}/messages/unread-count`, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    console.log('Непрочитанные сообщения клиента:', unreadResponse.data);
    
    const sellerUnreadResponse = await axios.get(`${API_BASE}/messages/unread-count`, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    console.log('Непрочитанные сообщения продавца:', sellerUnreadResponse.data);
    
    console.log('\n✅ Тест завершен!');
    
  } catch (error) {
    if (error.response?.data?.error?.includes('уже существует')) {
      console.log('ℹ️ Пользователь уже существует, продолжаем...');
    } else {
      console.error('❌ Ошибка:', error.response?.data?.error || error.message);
      console.error('Детали ошибки:', error.response?.data);
    }
  }
}

testChatDebug(); 