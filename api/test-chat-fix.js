const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testChatFix() {
  try {
    console.log('🔍 Тестирование исправления чатов...\n');
    
    // 1. Регистрация пользователя
    console.log('1. Регистрация пользователя...');
    try {
      await axios.post(`${API_BASE}/auth/register`, {
        email: 'testfix@test.com',
        password: 'password123',
        first_name: 'Test',
        last_name: 'Fix',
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
    
    // 2. Вход пользователя
    console.log('2. Вход пользователя...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'testfix@test.com',
      password: 'password123'
    });
    const token = loginResponse.data.token;
    console.log('✅ Пользователь вошел в систему');
    
    // 3. Тест API чатов
    console.log('3. Тест API чатов...');
    try {
      const chatsResponse = await axios.get(`${API_BASE}/messages/chats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ API чатов работает!');
      console.log('📋 Ответ:', chatsResponse.data);
    } catch (error) {
      console.log('❌ Ошибка API чатов:');
      console.log('   Статус:', error.response?.status);
      console.log('   Данные:', error.response?.data);
    }
    
    // 4. Тест API непрочитанных сообщений
    console.log('4. Тест API непрочитанных сообщений...');
    try {
      const unreadResponse = await axios.get(`${API_BASE}/messages/unread-count`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ API непрочитанных работает!');
      console.log('📋 Ответ:', unreadResponse.data);
    } catch (error) {
      console.log('❌ Ошибка API непрочитанных:');
      console.log('   Статус:', error.response?.status);
      console.log('   Данные:', error.response?.data);
    }
    
    console.log('\n✅ Тест завершен!');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.response?.data?.error || error.message);
  }
}

testChatFix(); 