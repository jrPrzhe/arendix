const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function createTestChat() {
  try {
    console.log('🔍 Создание тестового чата...\n');
    
    // 1. Регистрация клиента
    console.log('1. Регистрация клиента...');
    try {
      await axios.post(`${API_BASE}/auth/register`, {
        email: 'client@test.com',
        password: 'password123',
        first_name: 'Test',
        last_name: 'Client',
        role: 'client'
      });
      console.log('✅ Клиент зарегистрирован');
    } catch (error) {
      if (error.response?.data?.error?.includes('уже существует')) {
        console.log('ℹ️ Клиент уже существует');
      } else {
        console.log('❌ Ошибка регистрации клиента:', error.response?.data?.error);
        return;
      }
    }
    
    // 2. Регистрация продавца
    console.log('2. Регистрация продавца...');
    try {
      await axios.post(`${API_BASE}/auth/register`, {
        email: 'seller@test.com',
        password: 'password123',
        first_name: 'Test',
        last_name: 'Seller',
        role: 'seller'
      });
      console.log('✅ Продавец зарегистрирован');
    } catch (error) {
      if (error.response?.data?.error?.includes('уже существует')) {
        console.log('ℹ️ Продавец уже существует');
      } else {
        console.log('❌ Ошибка регистрации продавца:', error.response?.data?.error);
        return;
      }
    }
    
    // 3. Вход клиента
    console.log('3. Вход клиента...');
    const clientResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'client@test.com',
      password: 'password123'
    });
    const clientToken = clientResponse.data.token;
    console.log('✅ Клиент вошел в систему');
    
    // 4. Вход продавца
    console.log('4. Вход продавца...');
    const sellerResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'seller@test.com',
      password: 'password123'
    });
    const sellerToken = sellerResponse.data.token;
    console.log('✅ Продавец вошел в систему');
    
    // 5. Создание товара
    console.log('5. Создание товара...');
    const productResponse = await axios.post(`${API_BASE}/seller/products`, {
      title: 'Тестовый товар для чата',
      description: 'Описание товара',
      price_per_day: 1000,
      deposit_amount: 5000,
      category_id: 1
    }, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    const productId = productResponse.data.product.id;
    console.log('✅ Товар создан:', productId);
    
    // 6. Создание бронирования (это должно создать чат)
    console.log('6. Создание бронирования...');
    const bookingResponse = await axios.post(`${API_BASE}/bookings/draft`, {
      productId: productId,
      startDate: '2025-08-10',
      endDate: '2025-08-15',
      quantity: 1,
      notes: 'Тестовое бронирование для чата'
    }, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    const bookingId = bookingResponse.data.booking.id;
    console.log('✅ Бронирование создано:', bookingId);
    
    // 7. Проверка чатов клиента
    console.log('7. Проверка чатов клиента...');
    const clientChatsResponse = await axios.get(`${API_BASE}/messages/chats`, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    console.log('📋 Чаты клиента:', clientChatsResponse.data);
    
    // 8. Проверка чатов продавца
    console.log('8. Проверка чатов продавца...');
    const sellerChatsResponse = await axios.get(`${API_BASE}/messages/chats`, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    console.log('📋 Чаты продавца:', sellerChatsResponse.data);
    
    // 9. Проверка непрочитанных сообщений
    console.log('9. Проверка непрочитанных сообщений...');
    const clientUnreadResponse = await axios.get(`${API_BASE}/messages/unread-count`, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    console.log('📋 Непрочитанные клиента:', clientUnreadResponse.data);
    
    const sellerUnreadResponse = await axios.get(`${API_BASE}/messages/unread-count`, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    console.log('📋 Непрочитанные продавца:', sellerUnreadResponse.data);
    
    console.log('\n✅ Тест завершен!');
    console.log('\n📝 Инструкции для проверки:');
    console.log('1. Откройте http://localhost:3000');
    console.log('2. Войдите как client@test.com / password123');
    console.log('3. Перейдите в чат: http://localhost:3000/chat');
    console.log('4. Проверьте консоль браузера для отладочной информации');
    
  } catch (error) {
    console.error('❌ Ошибка:', error.response?.data?.error || error.message);
    console.error('Детали:', error.response?.data);
  }
}

createTestChat(); 