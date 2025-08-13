const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

async function testLogin() {
  try {
    console.log('🧪 Тестирование входа в систему...\n');

    const loginData = {
      email: 'seller@arenda.com',
      password: 'seller123'
    };

    console.log('Отправка запроса на вход...');
    const response = await axios.post(`${API_BASE_URL}/auth/login`, loginData);
    
    console.log('Ответ сервера:', response.data);
    
    if (response.data.success) {
      console.log('✅ Вход успешен!');
      console.log('Токен:', response.data.token);
    } else {
      console.log('❌ Ошибка входа:', response.data.error);
    }

  } catch (error) {
    console.error('❌ Ошибка запроса:', error.response?.data || error.message);
  }
}

testLogin(); 