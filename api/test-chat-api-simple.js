const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testChatAPI() {
  try {
    console.log('🔍 Тестирование API чатов...\n');
    
    // 1. Проверяем доступность сервера
    console.log('1. Проверка сервера...');
    try {
      const response = await axios.get(`${API_BASE}/products`);
      console.log('✅ Сервер работает');
    } catch (error) {
      console.log('❌ Сервер не отвечает:', error.message);
      return;
    }
    
    // 2. Регистрация пользователя
    console.log('2. Регистрация пользователя...');
    try {
      await axios.post(`${API_BASE}/auth/register`, {
        email: 'test@test.com',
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
        console.log('❌ Ошибка регистрации:', error.response?.data);
        return;
      }
    }
    
    // 3. Вход пользователя
    console.log('3. Вход пользователя...');
    let token;
    try {
      const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: 'test@test.com',
        password: 'password123'
      });
      token = loginResponse.data.token;
      console.log('✅ Пользователь вошел в систему');
    } catch (error) {
      console.log('❌ Ошибка входа:', error.response?.data);
      return;
    }
    
    // 4. Тест API чатов
    console.log('4. Тест API чатов...');
    try {
      const chatsResponse = await axios.get(`${API_BASE}/messages/chats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ API чатов работает');
      console.log('📋 Чаты:', chatsResponse.data);
    } catch (error) {
      console.log('❌ Ошибка API чатов:');
      console.log('   Статус:', error.response?.status);
      console.log('   Данные:', error.response?.data);
    }
    
    // 5. Тест API непрочитанных сообщений
    console.log('5. Тест API непрочитанных сообщений...');
    try {
      const unreadResponse = await axios.get(`${API_BASE}/messages/unread-count`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ API непрочитанных работает');
      console.log('📋 Непрочитанные:', unreadResponse.data);
    } catch (error) {
      console.log('❌ Ошибка API непрочитанных:');
      console.log('   Статус:', error.response?.status);
      console.log('   Данные:', error.response?.data);
    }
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testChatAPI(); 