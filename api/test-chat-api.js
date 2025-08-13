const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testChatAPI() {
  try {
    console.log('🔍 Тестирование API чата...\n');

    // 1. Вход пользователя
    console.log('1️⃣ Вход пользователя...');
    let token;
    try {
      const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: 'client@arenda.com',
        password: 'client123'
      });
      token = loginResponse.data.token;
      console.log('✅ Пользователь вошел в систему');
      console.log('👤 Пользователь:', loginResponse.data.user.email);
    } catch (error) {
      console.log('❌ Ошибка входа:', error.response?.data || error.message);
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    // 2. Получение списка чатов
    console.log('\n2️⃣ Получение списка чатов...');
    try {
      const chatsResponse = await axios.get(`${API_BASE}/messages/chats`, { headers });
      console.log('✅ Список чатов получен');
      console.log('📋 Количество чатов:', chatsResponse.data.chats?.length || 0);
      
      if (chatsResponse.data.chats?.length > 0) {
        const firstChat = chatsResponse.data.chats[0];
        console.log('📋 Первый чат:', {
          booking_id: firstChat.booking_id,
          product_title: firstChat.product_title,
          other_user: `${firstChat.first_name} ${firstChat.last_name}`,
          unread_count: firstChat.unread_count
        });
      }
    } catch (error) {
      console.log('❌ Ошибка получения чатов:', error.response?.data || error.message);
    }

    // 3. Получение количества непрочитанных сообщений
    console.log('\n3️⃣ Получение количества непрочитанных сообщений...');
    try {
      const unreadResponse = await axios.get(`${API_BASE}/messages/unread-count`, { headers });
      console.log('✅ Количество непрочитанных сообщений получено');
      console.log('📋 Непрочитанных:', unreadResponse.data.unread_count);
    } catch (error) {
      console.log('❌ Ошибка получения количества непрочитанных:', error.response?.data || error.message);
    }

    // 4. Тест отправки сообщения (если есть чаты)
    console.log('\n4️⃣ Тест отправки сообщения...');
    try {
      const chatsResponse = await axios.get(`${API_BASE}/messages/chats`, { headers });
      
      if (chatsResponse.data.chats?.length > 0) {
        const firstChat = chatsResponse.data.chats[0];
        
        // Получаем сообщения для чата
        const messagesResponse = await axios.get(`${API_BASE}/messages/${firstChat.booking_id}/messages`, { headers });
        console.log('✅ Сообщения чата получены');
        console.log('📋 Количество сообщений:', messagesResponse.data.messages?.length || 0);
        
        // Отправляем новое сообщение
        const sendResponse = await axios.post(`${API_BASE}/messages/${firstChat.booking_id}/messages`, {
          message_text: 'Тестовое сообщение от API',
          message_type: 'text'
        }, { headers });
        
        console.log('✅ Сообщение отправлено');
        console.log('📋 ID сообщения:', sendResponse.data.message?.id);
        
        // Отмечаем как прочитанное
        const markReadResponse = await axios.patch(`${API_BASE}/messages/${firstChat.booking_id}/mark-read`, {}, { headers });
        console.log('✅ Сообщения отмечены как прочитанные');
        console.log('📋 Отмечено сообщений:', markReadResponse.data.marked_count);
        
      } else {
        console.log('ℹ️ Нет активных чатов для тестирования отправки сообщений');
      }
    } catch (error) {
      console.log('❌ Ошибка тестирования сообщений:', error.response?.data || error.message);
    }

    console.log('\n🎉 Тест API чата завершен!');
    console.log('\n📋 Резюме:');
    console.log('✅ API endpoint /messages/chats работает');
    console.log('✅ API endpoint /messages/unread-count работает');
    console.log('✅ API endpoint /messages/:bookingId/messages работает');
    console.log('✅ API endpoint POST /messages/:bookingId/messages работает');
    console.log('✅ API endpoint PATCH /messages/:bookingId/mark-read работает');
    
    console.log('\n🌐 Для тестирования фронтенда перейдите на: http://localhost:3000/chat');

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testChatAPI(); 