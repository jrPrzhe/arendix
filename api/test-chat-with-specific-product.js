const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testChatWithSpecificProduct() {
  try {
    console.log('🧪 Тестирование чата с конкретным товаром...\n');

    // 1. Регистрация нового клиента
    console.log('1️⃣ Регистрация нового клиента...');
    const testEmail = `specific-chat-${Date.now()}@example.com`;
    const testPassword = 'password123';
    
    const registerResponse = await axios.post(`${API_BASE}/auth/register`, {
      email: testEmail,
      password: testPassword,
      first_name: 'Specific',
      last_name: 'ChatUser',
      role: 'client'
    });

    console.log('✅ Регистрация завершена:', registerResponse.data.message);

    // 2. Логин клиента
    console.log('\n2️⃣ Логин клиента...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: testEmail,
      password: testPassword
    });

    if (!loginResponse.data.token) {
      console.log('❌ Ошибка логина:', loginResponse.data);
      return;
    }

    const clientToken = loginResponse.data.token;
    console.log('✅ Клиент залогинен:', testEmail);

    // 3. Используем конкретный товар, который мы знаем
    const productId = '2a90ea38-239c-4727-bf76-6919bea0dde5'; // test product with seller
    console.log('\n3️⃣ Используем конкретный товар:', productId);

    // 4. Инициация чата
    console.log('\n4️⃣ Инициация чата...');
    try {
      const chatResponse = await axios.post(`${API_BASE}/messages/initiate/${productId}`, {}, {
        headers: {
          'Authorization': `Bearer ${clientToken}`
        }
      });

      if (chatResponse.data.success) {
        console.log('✅ Чат инициирован успешно');
        console.log('📋 Информация о чате:', chatResponse.data.chat);
      } else {
        console.log('❌ Ошибка инициации чата:', chatResponse.data.error);
      }
    } catch (error) {
      console.log('❌ Ошибка инициации чата:');
      console.log('   Статус:', error.response?.status);
      console.log('   Данные:', error.response?.data);
      console.log('   Сообщение:', error.message);
    }

    // 5. Проверяем список чатов
    console.log('\n5️⃣ Проверка списка чатов...');
    const chatsResponse = await axios.get(`${API_BASE}/messages/chats`, {
      headers: {
        'Authorization': `Bearer ${clientToken}`
      }
    });

    if (chatsResponse.data.success) {
      console.log('✅ Чаты получены:', chatsResponse.data.chats.length);
      chatsResponse.data.chats.forEach((chat, index) => {
        console.log(`   ${index + 1}. ${chat.product_title} (${chat.booking_id})`);
      });
    } else {
      console.log('❌ Ошибка получения чатов:', chatsResponse.data.error);
    }

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('📊 Статус ответа:', error.response.status);
    }
  }
}

testChatWithSpecificProduct(); 