const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testChatWithExistingProduct() {
  try {
    console.log('🧪 Тестирование чата с существующим товаром...\n');

    // 1. Регистрация клиента
    console.log('1️⃣ Регистрация клиента...');
    const clientEmail = `chat-client-${Date.now()}@example.com`;
    
    await axios.post(`${API_BASE}/auth/register`, {
      email: clientEmail,
      password: 'password123',
      first_name: 'Chat',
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
    console.log('📋 Полная структура товара:', JSON.stringify(product, null, 2));

    // 4. Инициация чата клиентом
    console.log('\n3️⃣ Инициация чата клиентом...');
    const initiateChatResponse = await axios.post(`${API_BASE}/messages/initiate/${product.id}`, {}, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (initiateChatResponse.data.success) {
      console.log('✅ Чат инициирован:', initiateChatResponse.data.chat.booking_id);
    } else {
      console.log('❌ Ошибка инициации чата:', initiateChatResponse.data.error);
      return;
    }

    const bookingId = initiateChatResponse.data.chat.booking_id;

    // 5. Проверка списка чатов клиента
    console.log('\n4️⃣ Проверка списка чатов клиента...');
    const clientChatsResponse = await axios.get(`${API_BASE}/messages/chats`, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (clientChatsResponse.data.success) {
      console.log('✅ Чаты клиента получены:', clientChatsResponse.data.chats.length);
      const chat = clientChatsResponse.data.chats.find(c => c.booking_id === bookingId);
      if (chat) {
        console.log('📋 Найден чат:', chat.booking_id);
        console.log('📋 С собеседником:', chat.first_name, chat.last_name);
      }
    }

    // 6. Отправка сообщения от клиента
    console.log('\n5️⃣ Отправка сообщения от клиента...');
    const sendMessageResponse = await axios.post(`${API_BASE}/messages/${bookingId}/messages`, {
      message_text: 'Привет! Меня интересует этот товар. Можно ли его забронировать?',
      message_type: 'text'
    }, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (sendMessageResponse.data.success) {
      console.log('✅ Сообщение отправлено клиентом:', sendMessageResponse.data.message.id);
    } else {
      console.log('❌ Ошибка отправки сообщения:', sendMessageResponse.data.error);
      return;
    }

    // 7. Проверка сообщений в чате
    console.log('\n6️⃣ Проверка сообщений в чате...');
    const messagesResponse = await axios.get(`${API_BASE}/messages/${bookingId}/messages`, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (messagesResponse.data.success) {
      console.log('✅ Сообщения получены:', messagesResponse.data.messages.length);
      messagesResponse.data.messages.forEach((msg, index) => {
        console.log(`   ${index + 1}. ${msg.sender_first_name}: ${msg.message_text}`);
      });
    }

    // 8. Получение информации о продавце для логина
    console.log('\n7️⃣ Получение информации о продавце...');
    const sellerId = product.seller_id;
    console.log('📋 ID продавца:', sellerId);

    // 9. Создание тестового аккаунта продавца (или использование существующего)
    console.log('\n8️⃣ Создание тестового аккаунта продавца...');
    const sellerEmail = `chat-seller-${Date.now()}@example.com`;
    
    await axios.post(`${API_BASE}/auth/register`, {
      email: sellerEmail,
      password: 'password123',
      first_name: 'Chat',
      last_name: 'Seller',
      role: 'seller'
    });

    const sellerLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: sellerEmail,
      password: 'password123'
    });
    const sellerToken = sellerLoginResponse.data.token;
    console.log('✅ Продавец залогинен');

    // 10. Проверка списка чатов продавца
    console.log('\n9️⃣ Проверка списка чатов продавца...');
    const sellerChatsResponse = await axios.get(`${API_BASE}/messages/chats`, {
      headers: { 'Authorization': `Bearer ${sellerToken}` }
    });

    if (sellerChatsResponse.data.success) {
      console.log('✅ Чаты продавца получены:', sellerChatsResponse.data.chats.length);
      const sellerChat = sellerChatsResponse.data.chats.find(c => c.booking_id === bookingId);
      if (sellerChat) {
        console.log('📋 Найден чат у продавца:', sellerChat.booking_id);
        console.log('📋 С клиентом:', sellerChat.first_name, sellerChat.last_name);
        console.log('📋 Непрочитанных сообщений:', sellerChat.unread_count);
      }
    }

    // 11. Отправка ответа от продавца
    console.log('\n🔟 Отправка ответа от продавца...');
    const sellerReplyResponse = await axios.post(`${API_BASE}/messages/${bookingId}/messages`, {
      message_text: 'Здравствуйте! Конечно, товар доступен для бронирования. Когда планируете аренду?',
      message_type: 'text'
    }, {
      headers: { 'Authorization': `Bearer ${sellerToken}` }
    });

    if (sellerReplyResponse.data.success) {
      console.log('✅ Ответ отправлен продавцом:', sellerReplyResponse.data.message.id);
    } else {
      console.log('❌ Ошибка отправки ответа:', sellerReplyResponse.data.error);
      return;
    }

    // 12. Финальная проверка всех сообщений
    console.log('\n1️⃣1️⃣ Финальная проверка всех сообщений...');
    const finalMessagesResponse = await axios.get(`${API_BASE}/messages/${bookingId}/messages`, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (finalMessagesResponse.data.success) {
      console.log('✅ Все сообщения в чате:', finalMessagesResponse.data.messages.length);
      finalMessagesResponse.data.messages.forEach((msg, index) => {
        const sender = msg.sender_first_name + ' ' + msg.sender_last_name;
        const time = new Date(msg.created_at).toLocaleTimeString('ru-RU');
        console.log(`   ${index + 1}. [${time}] ${sender}: ${msg.message_text}`);
      });
    }

    console.log('\n🎉 Тестирование чата с существующим товаром завершено успешно!');
    console.log('📋 Чат создан и работает корректно');

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('📊 Статус ответа:', error.response.status);
    }
  }
}

testChatWithExistingProduct(); 