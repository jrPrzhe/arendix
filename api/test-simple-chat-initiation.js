const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testSimpleChatInitiation() {
  try {
    console.log('🧪 Простой тест инициации чата...\n');

    // 1. Регистрация клиента
    console.log('1️⃣ Регистрация клиента...');
    const clientEmail = `simple-chat-${Date.now()}@example.com`;
    
    await axios.post(`${API_BASE}/auth/register`, {
      email: clientEmail,
      password: 'password123',
      first_name: 'Simple',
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

    // 4. Инициация чата клиентом
    console.log('\n3️⃣ Инициация чата клиентом...');
    console.log('📋 Отправляем запрос на:', `${API_BASE}/messages/initiate/${product.id}`);
    
    try {
      const initiateChatResponse = await axios.post(`${API_BASE}/messages/initiate/${product.id}`, {}, {
        headers: { 'Authorization': `Bearer ${clientToken}` }
      });

      console.log('📊 Ответ сервера:', initiateChatResponse.data);

      if (initiateChatResponse.data.success) {
        console.log('✅ Чат инициирован:', initiateChatResponse.data.chat.booking_id);
      } else {
        console.log('❌ Ошибка инициации чата:', initiateChatResponse.data.error);
      }
    } catch (error) {
      console.log('❌ Ошибка запроса:', error.response?.data || error.message);
      console.log('📊 Статус:', error.response?.status);
    }

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('📊 Статус ответа:', error.response.status);
    }
  }
}

testSimpleChatInitiation(); 