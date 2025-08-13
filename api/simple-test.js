const axios = require('axios');

async function test() {
  try {
    console.log('Тестирование API...');
    
    const response = await axios.get('http://localhost:3001/health');
    console.log('API работает:', response.data);
    
    const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'test@test.com',
      password: '123456'
    });
    console.log('Вход успешен:', loginResponse.data);
    
  } catch (error) {
    console.error('Ошибка:', error.message);
    if (error.response) {
      console.error('Статус:', error.response.status);
      console.error('Данные:', error.response.data);
    }
  }
}

test(); 