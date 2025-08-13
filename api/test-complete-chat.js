const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testCompleteChat() {
  try {
    console.log('🧪 Полный тест чата...\n');

    // 1. Регистрация клиента
    console.log('1️⃣ Регистрация клиента...');
    const testEmail = `complete-chat-${Date.now()}@example.com`;
    
    const registerResponse = await axios.post(`${API_BASE}/auth/register`, {
      email: testEmail,
      password: 'password123',
      first_name: 'Complete',
      last_name: 'ChatUser',
      role: 'client'
    });

    console.log('✅ Регистрация завершена');

    // 2. Логин
    console.log('\n2️⃣ Логин...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: testEmail,
      password: 'password123'
    });

    const clientToken = loginResponse.data.token;
    console.log('✅ Логин завершен');

    // 3. Инициация чата
    console.log('\n3️⃣ Инициация чата...');
    const productId = '2a90ea38-239c-4727-bf76-6919bea0dde5';
    
    const chatResponse = await axios.post(`${API_BASE}/messages/initiate/${productId}`, {}, {
      headers: {
        'Authorization': `Bearer ${clientToken}`
      }
    });

    if (chatResponse.data.success) {
      console.log('✅ Чат инициирован:', chatResponse.data.chat.booking_id);
      
      const bookingId = chatResponse.data.chat.booking_id;

      // 4. Отправка сообщения
      console.log('\n4️⃣ Отправка сообщения...');
      const messageResponse = await axios.post(`${API_BASE}/messages/${bookingId}/messages`, {
        message_text: 'Привет! Меня интересует этот товар. Можете рассказать подробнее?'
      }, {
        headers: {
          'Authorization': `Bearer ${clientToken}`
        }
      });

      if (messageResponse.data.success) {
        console.log('✅ Сообщение отправлено:', messageResponse.data.message.id);
      } else {
        console.log('❌ Ошибка отправки сообщения:', messageResponse.data.error);
      }

      // 5. Получение сообщений
      console.log('\n5️⃣ Получение сообщений...');
      const messagesResponse = await axios.get(`${API_BASE}/messages/${bookingId}/messages`, {
        headers: {
          'Authorization': `Bearer ${clientToken}`
        }
      });

      if (messagesResponse.data.success) {
        console.log('✅ Сообщения получены:', messagesResponse.data.messages.length);
        messagesResponse.data.messages.forEach((msg, index) => {
          console.log(`   ${index + 1}. ${msg.sender_first_name}: ${msg.message_text}`);
        });
      } else {
        console.log('❌ Ошибка получения сообщений:', messagesResponse.data.error);
      }

      // 6. Проверка списка чатов
      console.log('\n6️⃣ Проверка списка чатов...');
      const chatsResponse = await axios.get(`${API_BASE}/messages/chats`, {
        headers: {
          'Authorization': `Bearer ${clientToken}`
        }
      });

      if (chatsResponse.data.success) {
        console.log('✅ Чаты получены:', chatsResponse.data.chats.length);
        chatsResponse.data.chats.forEach((chat, index) => {
          console.log(`   ${index + 1}. ${chat.product_title} (${chat.booking_id})`);
          console.log(`      Последнее сообщение: ${chat.last_message || 'Нет сообщений'}`);
          console.log(`      Непрочитанных: ${chat.unread_count}`);
        });
      } else {
        console.log('❌ Ошибка получения чатов:', chatsResponse.data.error);
      }

    } else {
      console.log('❌ Ошибка инициации чата:', chatResponse.data.error);
    }

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('📊 Статус ответа:', error.response.status);
    }
  }
}

testCompleteChat(); 