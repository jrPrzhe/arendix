const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

// Тестовые данные
const adminCredentials = {
  email: 'admin@example.com',
  password: 'admin123'
};

async function testAdminChatLogs() {
  console.log('🧪 Тестирование доступа админа к логам чатов\n');

  try {
    // 1. Вход админа
    console.log('1️⃣ Вход админа...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, adminCredentials);
    
    if (!loginResponse.data.token) {
      console.log('❌ Ошибка входа админа');
      return;
    }
    
    const adminToken = loginResponse.data.token;
    console.log('✅ Админ успешно вошел\n');

    // 2. Получение списка чатов
    console.log('2️⃣ Получение списка чатов...');
    const chatsResponse = await axios.get(`${API_BASE}/messages/chats`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });

    if (chatsResponse.data.success) {
      const chats = chatsResponse.data.chats;
      console.log(`✅ Найдено чатов: ${chats.length}`);
      
      if (chats.length > 0) {
        const firstChat = chats[0];
        console.log(`📋 Первый чат: ${firstChat.first_name} ${firstChat.last_name} - ${firstChat.product_title}`);
        console.log(`🆔 ID бронирования: ${firstChat.booking_id}\n`);

        // 3. Получение логов для первого чата
        console.log('3️⃣ Получение логов чата...');
        const logsResponse = await axios.get(`${API_BASE}/messages/${firstChat.booking_id}/logs`, {
          headers: { Authorization: `Bearer ${adminToken}` }
        });

        if (logsResponse.data.success) {
          const logs = logsResponse.data.logs;
          console.log(`✅ Найдено логов: ${logs.length}`);
          
          if (logs.length > 0) {
            console.log('📝 Примеры логов:');
            logs.slice(0, 3).forEach((log, index) => {
              console.log(`   ${index + 1}. ${log.action} - ${log.first_name} ${log.last_name} (${formatTime(log.created_at)})`);
              if (log.message_text) {
                console.log(`      💬 "${log.message_text.substring(0, 50)}..."`);
              }
            });
          } else {
            console.log('⚠️ Логи не найдены');
          }
        } else {
          console.log(`❌ Ошибка получения логов: ${logsResponse.data.error}`);
        }
      } else {
        console.log('⚠️ Чаты не найдены');
        console.log('💡 Создайте чат через карточку товара или бронирование');
      }
    } else {
      console.log(`❌ Ошибка получения чатов: ${chatsResponse.data.error}`);
    }

  } catch (error) {
    console.log('❌ Ошибка тестирования:', error.response?.data || error.message);
  }
}

function formatTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

testAdminChatLogs(); 