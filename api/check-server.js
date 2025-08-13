const axios = require('axios');

async function checkServer() {
  try {
    console.log('🔍 Проверка сервера...');
    
    // Проверяем, что сервер отвечает
    const response = await axios.get('http://localhost:3001/api/products');
    console.log('✅ Сервер работает');
    console.log('📋 Ответ:', response.status);
    
    // Проверяем маршрут чатов (должен вернуть 401 без токена)
    try {
      await axios.get('http://localhost:3001/api/messages/chats');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Маршрут /messages/chats доступен (требует авторизации)');
      } else {
        console.log('❌ Маршрут /messages/chats недоступен:', error.response?.status);
      }
    }
    
  } catch (error) {
    console.log('❌ Сервер не отвечает:', error.message);
  }
}

checkServer(); 