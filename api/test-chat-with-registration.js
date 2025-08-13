const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testChatWithRegistration() {
  try {
    console.log('🧪 Тестирование чата с регистрацией нового клиента...\n');

    // 1. Регистрация нового клиента
    console.log('1️⃣ Регистрация нового клиента...');
    const testEmail = `test-chat-${Date.now()}@example.com`;
    const testPassword = 'password123';
    
    const registerResponse = await axios.post(`${API_BASE}/auth/register`, {
      email: testEmail,
      password: testPassword,
      first_name: 'Test',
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

    // 3. Получаем список товаров
    console.log('\n3️⃣ Получение списка товаров...');
    const productsResponse = await axios.get(`${API_BASE}/products`);
    
    if (!productsResponse.data.success || productsResponse.data.products.length === 0) {
      console.log('❌ Нет доступных товаров');
      return;
    }

    const product = productsResponse.data.products[0];
    console.log('✅ Найден товар:', product.title, '(ID:', product.id + ')');

    // 4. Инициация чата
    console.log('\n4️⃣ Инициация чата...');
    const chatResponse = await axios.post(`${API_BASE}/messages/initiate/${product.id}`, {}, {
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

    // 6. Отправляем сообщение
    if (chatResponse.data.success) {
      console.log('\n6️⃣ Отправка сообщения...');
      const messageResponse = await axios.post(`${API_BASE}/messages/${chatResponse.data.chat.booking_id}/messages`, {
        message_text: 'Привет! Меня интересует этот товар. Можете рассказать подробнее?'
      }, {
        headers: {
          'Authorization': `Bearer ${clientToken}`
        }
      });

      if (messageResponse.data.success) {
        console.log('✅ Сообщение отправлено успешно');
      } else {
        console.log('❌ Ошибка отправки сообщения:', messageResponse.data.error);
      }
    }

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('📊 Статус ответа:', error.response.status);
    }
  }
}

testChatWithRegistration(); 