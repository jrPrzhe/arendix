const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testRoutes() {
  try {
    console.log('🔍 Проверка маршрутов...\n');
    
    // Проверяем основные маршруты
    const routes = [
      '/products',
      '/auth/login',
      '/messages/chats',
      '/messages/unread-count'
    ];
    
    for (const route of routes) {
      try {
        console.log(`Проверка маршрута: ${route}`);
        const response = await axios.get(`${API_BASE}${route}`);
        console.log(`✅ ${route} - доступен (статус: ${response.status})`);
      } catch (error) {
        if (error.response?.status === 401) {
          console.log(`✅ ${route} - доступен (требует авторизации)`);
        } else {
          console.log(`❌ ${route} - ошибка: ${error.response?.status} - ${error.response?.data?.error || error.message}`);
        }
      }
    }
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testRoutes(); 