const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testSimpleChat() {
  try {
    console.log('🧪 Простой тест чата...\n');

    // 1. Проверяем, что сервер работает
    console.log('1️⃣ Проверка сервера...');
    const healthResponse = await axios.get(`${API_BASE}/products`);
    console.log('✅ Сервер работает');

    // 2. Регистрация клиента
    console.log('\n2️⃣ Регистрация клиента...');
    const testEmail = `simple-chat-${Date.now()}@example.com`;
    
    const registerResponse = await axios.post(`${API_BASE}/auth/register`, {
      email: testEmail,
      password: 'password123',
      first_name: 'Simple',
      last_name: 'ChatUser',
      role: 'client'
    });

    console.log('✅ Регистрация завершена');

    // 3. Логин
    console.log('\n3️⃣ Логин...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: testEmail,
      password: 'password123'
    });

    const clientToken = loginResponse.data.token;
    console.log('✅ Логин завершен');

    // 4. Проверяем список чатов (должен быть пустым)
    console.log('\n4️⃣ Проверка списка чатов...');
    const chatsResponse = await axios.get(`${API_BASE}/messages/chats`, {
      headers: {
        'Authorization': `Bearer ${clientToken}`
      }
    });

    console.log('✅ Список чатов получен:', chatsResponse.data.chats.length);

    // 5. Проверяем конкретный товар
    console.log('\n5️⃣ Проверка товара...');
    const productId = '2a90ea38-239c-4727-bf76-6919bea0dde5';
    
    try {
      const productResponse = await axios.get(`${API_BASE}/products/${productId}`);
      console.log('✅ Товар найден:', productResponse.data.product.title);
      console.log('📋 Seller ID:', productResponse.data.product.seller_id);
    } catch (error) {
      console.log('❌ Ошибка получения товара:', error.response?.data || error.message);
    }

    // 6. Пробуем инициацию чата
    console.log('\n6️⃣ Инициация чата...');
    try {
      const chatResponse = await axios.post(`${API_BASE}/messages/initiate/${productId}`, {}, {
        headers: {
          'Authorization': `Bearer ${clientToken}`
        }
      });

      console.log('✅ Чат инициирован:', chatResponse.data);
    } catch (error) {
      console.log('❌ Ошибка инициации чата:');
      console.log('   Статус:', error.response?.status);
      console.log('   Данные:', error.response?.data);
      console.log('   Сообщение:', error.message);
    }

  } catch (error) {
    console.error('❌ Общая ошибка:', error.response?.data || error.message);
  }
}

testSimpleChat(); 