const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testSimpleChatCheck() {
  try {
    console.log('🔍 Проверка API чатов...\n');
    
    // 1. Проверяем, что сервер работает
    console.log('1. Проверка доступности сервера...');
    try {
      await axios.get(`${API_BASE}/products`);
      console.log('✅ Сервер работает');
    } catch (error) {
      console.log('❌ Сервер не отвечает:', error.message);
      return;
    }
    
    // 2. Регистрация тестового пользователя
    console.log('2. Регистрация тестового пользователя...');
    try {
      await axios.post(`${API_BASE}/auth/register`, {
        email: 'testuser@test.com',
        password: 'password123',
        first_name: 'Test',
        last_name: 'User',
        role: 'client'
      });
      console.log('✅ Пользователь зарегистрирован');
    } catch (error) {
      if (error.response?.data?.error?.includes('уже существует')) {
        console.log('ℹ️ Пользователь уже существует');
      } else {
        console.log('❌ Ошибка регистрации:', error.response?.data?.error);
        return;
      }
    }
    
    // 3. Вход пользователя
    console.log('3. Вход пользователя...');
    let token;
    try {
      const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: 'testuser@test.com',
        password: 'password123'
      });
      token = loginResponse.data.token;
      console.log('✅ Пользователь вошел в систему');
    } catch (error) {
      console.log('❌ Ошибка входа:', error.response?.data?.error);
      return;
    }
    
    // 4. Проверка API чатов
    console.log('4. Проверка API чатов...');
    try {
      const chatsResponse = await axios.get(`${API_BASE}/messages/chats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ API чатов отвечает');
      console.log('📋 Ответ:', JSON.stringify(chatsResponse.data, null, 2));
    } catch (error) {
      console.log('❌ Ошибка API чатов:');
      console.log('   Статус:', error.response?.status);
      console.log('   Данные:', error.response?.data);
      console.log('   Сообщение:', error.message);
    }
    
    // 5. Проверка непрочитанных сообщений
    console.log('5. Проверка непрочитанных сообщений...');
    try {
      const unreadResponse = await axios.get(`${API_BASE}/messages/unread-count`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ API непрочитанных сообщений отвечает');
      console.log('📋 Ответ:', JSON.stringify(unreadResponse.data, null, 2));
    } catch (error) {
      console.log('❌ Ошибка API непрочитанных сообщений:');
      console.log('   Статус:', error.response?.status);
      console.log('   Данные:', error.response?.data);
    }
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testSimpleChatCheck(); 