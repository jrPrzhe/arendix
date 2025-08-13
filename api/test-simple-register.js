const axios = require('axios');

const API_URL = 'http://localhost:3001/api';

async function testSimpleRegister() {
  try {
    console.log('🧪 Простой тест регистрации...\n');

    const email = `test${Date.now()}@test.com`;
    
    console.log('📧 Email:', email);

    // Тест без валидации
    const response = await axios.post(`${API_URL}/auth/register`, {
      email: email,
      password: '123456',
      first_name: 'Test',
      last_name: 'User',
      phone: '+1234567890',
      role: 'client'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Регистрация успешна:', response.data);

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    if (error.response) {
      console.error('Статус:', error.response.status);
      console.error('Данные:', error.response.data);
      
      // Если есть ошибки валидации, покажем их
      if (error.response.data.details) {
        console.error('Ошибки валидации:');
        error.response.data.details.forEach(detail => {
          console.error(`  - ${detail.param}: ${detail.msg}`);
        });
      }
    }
  }
}

testSimpleRegister(); 