const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testChatInitiation() {
  try {
    console.log('🧪 Тестирование инициации чата...\n');

    // 1. Логин клиента
    console.log('1️⃣ Логин клиента...');
    const clientLogin = await axios.post(`${API_BASE}/auth/login`, {
      email: 'test@example.com',
      password: 'password123'
    });

    if (!clientLogin.data.token) {
      console.log('❌ Ошибка логина клиента:', clientLogin.data);
      return;
    }

    const clientToken = clientLogin.data.token;
    console.log('✅ Клиент залогинен');

    // 2. Получаем список товаров
    console.log('\n2️⃣ Получение списка товаров...');
    const productsResponse = await axios.get(`${API_BASE}/products`);
    
    if (!productsResponse.data.success || productsResponse.data.products.length === 0) {
      console.log('❌ Нет доступных товаров');
      return;
    }

    const product = productsResponse.data.products[0];
    console.log('✅ Найден товар:', product.title, '(ID:', product.id + ')');

    // 3. Инициация чата
    console.log('\n3️⃣ Инициация чата...');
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

    // 4. Проверяем список чатов
    console.log('\n4️⃣ Проверка списка чатов...');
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

testChatInitiation(); 