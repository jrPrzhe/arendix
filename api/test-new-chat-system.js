const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testNewChatSystem() {
  try {
    console.log('🔍 Тестирование новой системы чатов...\n');
    
    // 1. Регистрация клиента
    console.log('1. Регистрация клиента...');
    try {
      await axios.post(`${API_BASE}/auth/register`, {
        email: 'newclient@test.com',
        password: 'password123',
        first_name: 'New',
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
        email: 'newseller@test.com',
        password: 'password123',
        first_name: 'New',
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
      email: 'newclient@test.com',
      password: 'password123'
    });
    const clientToken = clientResponse.data.token;
    console.log('✅ Клиент вошел в систему');
    
    // 4. Вход продавца
    console.log('4. Вход продавца...');
    const sellerResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'newseller@test.com',
      password: 'password123'
    });
    const sellerToken = sellerResponse.data.token;
    console.log('✅ Продавец вошел в систему');
    
    // 5. Создание товара
    console.log('5. Создание товара...');
    const productResponse = await axios.post(`${API_BASE}/seller/products`, {
      title: 'Новый тестовый товар',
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
    console.log('6. Проверка чатов клиента (до инициации)...');
    const chatsBeforeResponse = await axios.get(`${API_BASE}/messages/chats`, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    console.log('📋 Чаты до инициации:', chatsBeforeResponse.data);
    
    // 7. Инициация чата
    console.log('7. Инициация чата...');
    const chatResponse = await axios.post(`${API_BASE}/messages/initiate/${productId}`, {}, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    console.log('📋 Ответ инициации чата:', chatResponse.data);
    
    // 8. Проверка чатов клиента (должен появиться чат)
    console.log('8. Проверка чатов клиента (после инициации)...');
    const chatsAfterResponse = await axios.get(`${API_BASE}/messages/chats`, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    console.log('📋 Чаты после инициации:', chatsAfterResponse.data);
    
    // 9. Проверка чатов продавца
    console.log('9. Проверка чатов продавца...');
    const sellerChatsResponse = await axios.get(`${API_BASE}/messages/chats`, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    console.log('📋 Чаты продавца:', sellerChatsResponse.data);
    
    // 10. Проверка непрочитанных сообщений
    console.log('10. Проверка непрочитанных сообщений...');
    const clientUnreadResponse = await axios.get(`${API_BASE}/messages/unread-count`, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    console.log('📋 Непрочитанные клиента:', clientUnreadResponse.data);
    
    const sellerUnreadResponse = await axios.get(`${API_BASE}/messages/unread-count`, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    console.log('📋 Непрочитанные продавца:', sellerUnreadResponse.data);
    
    console.log('\n✅ Тест завершен!');
    
  } catch (error) {
    console.error('❌ Ошибка:', error.response?.data?.error || error.message);
    console.error('Детали:', error.response?.data);
  }
}

testNewChatSystem(); 