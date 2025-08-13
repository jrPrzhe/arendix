const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testChatMessaging() {
  try {
    console.log('🧪 Тестирование функционала чатов и сообщений...\n');

    // 1. Регистрация продавца
    console.log('1️⃣ Регистрация продавца...');
    const sellerEmail = `chat-seller-${Date.now()}@example.com`;
    
    await axios.post(`${API_BASE}/auth/register`, {
      email: sellerEmail,
      password: 'password123',
      first_name: 'Chat',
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
      title: 'Товар для тестирования чата',
      description: 'Описание товара для тестирования чата',
      price_per_day: 1000,
      category_id: '17aef2e8-27f3-48d7-ae88-bd20c4b8843c', // Свадебный декор
      pickup_address: 'Москва, ул. Чатовая, 123',
      deposit_amount: 500
    }, {
      headers: { 'Authorization': `Bearer ${sellerToken}` }
    });

    if (createProductResponse.data.success) {
      console.log('✅ Товар создан:', createProductResponse.data.product.id);
    } else {
      console.log('❌ Ошибка создания товара:', createProductResponse.data.error);
      return;
    }

    // 4. Регистрация клиента
    console.log('\n3️⃣ Регистрация клиента...');
    const clientEmail = `chat-client-${Date.now()}@example.com`;
    
    await axios.post(`${API_BASE}/auth/register`, {
      email: clientEmail,
      password: 'password123',
      first_name: 'Chat',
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
    const sellerProductsResponse = await axios.get(`${API_BASE}/seller/products`, {
      headers: { 'Authorization': `Bearer ${sellerToken}` }
    });
    
    const ourProduct = sellerProductsResponse.data.products.find(p => 
      p.title === 'Товар для тестирования чата'
    );
    
    if (!ourProduct) {
      console.log('❌ Товар не найден');
      return;
    }
    console.log('✅ Товар найден:', ourProduct.id);

    // 7. Инициация чата клиентом
    console.log('\n5️⃣ Инициация чата клиентом...');
    const initiateChatResponse = await axios.post(`${API_BASE}/messages/initiate/${ourProduct.id}`, {}, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (initiateChatResponse.data.success) {
      console.log('✅ Чат инициирован:', initiateChatResponse.data.booking.id);
    } else {
      console.log('❌ Ошибка инициации чата:', initiateChatResponse.data.error);
      return;
    }

    const bookingId = initiateChatResponse.data.booking.id;

    // 8. Проверка списка чатов клиента
    console.log('\n6️⃣ Проверка списка чатов клиента...');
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

    // 9. Отправка сообщения от клиента
    console.log('\n7️⃣ Отправка сообщения от клиента...');
    const sendMessageResponse = await axios.post(`${API_BASE}/messages/${bookingId}`, {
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

    // 10. Проверка сообщений в чате
    console.log('\n8️⃣ Проверка сообщений в чате...');
    const messagesResponse = await axios.get(`${API_BASE}/messages/${bookingId}`, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (messagesResponse.data.success) {
      console.log('✅ Сообщения получены:', messagesResponse.data.messages.length);
      messagesResponse.data.messages.forEach((msg, index) => {
        console.log(`   ${index + 1}. ${msg.sender_first_name}: ${msg.message_text}`);
      });
    }

    // 11. Проверка списка чатов продавца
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

    // 12. Отправка ответа от продавца
    console.log('\n🔟 Отправка ответа от продавца...');
    const sellerReplyResponse = await axios.post(`${API_BASE}/messages/${bookingId}`, {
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

    // 13. Финальная проверка всех сообщений
    console.log('\n1️⃣1️⃣ Финальная проверка всех сообщений...');
    const finalMessagesResponse = await axios.get(`${API_BASE}/messages/${bookingId}`, {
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

    console.log('\n🎉 Тестирование функционала чатов завершено успешно!');
    console.log('📋 Чат создан и работает корректно');

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('📊 Статус ответа:', error.response.status);
    }
  }
}

testChatMessaging(); 