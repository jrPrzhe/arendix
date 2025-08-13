const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testLogin() {
  try {
    console.log('🧪 Тестирование входа...\n');

    // Тест входа с новым пользователем
    console.log('1️⃣ Тест входа с новым пользователем...');
    try {
      const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: 'test@example.com',
        password: 'test123'
      });
      console.log('✅ Вход успешен:', {
        message: loginResponse.data.message,
        user: loginResponse.data.user.email,
        token: loginResponse.data.token ? 'Получен' : 'Отсутствует'
      });
    } catch (error) {
      console.log('❌ Ошибка входа:', error.response?.data || error.message);
    }

    // Тест входа с существующим пользователем
    console.log('\n2️⃣ Тест входа с существующим пользователем...');
    try {
      const loginResponse2 = await axios.post(`${API_BASE}/auth/login`, {
        email: 'client@arenda.com',
        password: 'client123'
      });
      console.log('✅ Вход успешен:', {
        message: loginResponse2.data.message,
        user: loginResponse2.data.user.email,
        token: loginResponse2.data.token ? 'Получен' : 'Отсутствует'
      });
    } catch (error) {
      console.log('❌ Ошибка входа:', error.response?.data || error.message);
    }

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testLogin(); 