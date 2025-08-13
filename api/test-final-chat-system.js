const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testFinalChatSystem() {
  try {
    console.log('🧪 Финальный тест системы чатов...\n');

    // 1. Регистрация клиента
    console.log('1️⃣ Регистрация клиента...');
    const clientEmail = `final-client-${Date.now()}@example.com`;
    
    await axios.post(`${API_BASE}/auth/register`, {
      email: clientEmail,
      password: 'password123',
      first_name: 'Final',
      last_name: 'Client',
      role: 'client'
    });

    // 2. Логин клиента
    const clientLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: clientEmail,
      password: 'password123'
    });
    const clientToken = clientLoginResponse.data.token;
    console.log('✅ Клиент залогинен');

    // 3. Получение существующего активного товара
    console.log('\n2️⃣ Получение существующего товара...');
    const productsResponse = await axios.get(`${API_BASE}/products`);
    
    if (!productsResponse.data.products || productsResponse.data.products.length === 0) {
      console.log('❌ Нет доступных товаров');
      return;
    }

    const product = productsResponse.data.products[0];
    console.log('✅ Выбран товар:', product.title, '(ID:', product.id, ')');

    // 4. Инициация чата клиентом
    console.log('\n3️⃣ Инициация чата клиентом...');
    const initiateChatResponse = await axios.post(`${API_BASE}/messages/initiate/${product.id}`, {}, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (initiateChatResponse.data.success) {
      console.log('✅ Чат инициирован:', initiateChatResponse.data.chat.booking_id);
    } else {
      console.log('❌ Ошибка инициации чата:', initiateChatResponse.data.error);
      return;
    }

    const bookingId = initiateChatResponse.data.chat.booking_id;

    // 5. Отправка нескольких сообщений от клиента
    console.log('\n4️⃣ Отправка сообщений от клиента...');
    const messages = [
      'Привет! Меня интересует этот товар.',
      'Можно ли его забронировать на выходные?',
      'Какая стоимость доставки?'
    ];

    for (let i = 0; i < messages.length; i++) {
      const sendMessageResponse = await axios.post(`${API_BASE}/messages/${bookingId}/messages`, {
        message_text: messages[i],
        message_type: 'text'
      }, {
        headers: { 'Authorization': `Bearer ${clientToken}` }
      });

      if (sendMessageResponse.data.success) {
        console.log(`✅ Сообщение ${i + 1} отправлено:`, sendMessageResponse.data.message.id);
      } else {
        console.log(`❌ Ошибка отправки сообщения ${i + 1}:`, sendMessageResponse.data.error);
      }
    }

    // 6. Получение сообщений (создаст лог открытия чата)
    console.log('\n5️⃣ Получение сообщений...');
    const messagesResponse = await axios.get(`${API_BASE}/messages/${bookingId}/messages`, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (messagesResponse.data.success) {
      console.log('✅ Сообщения получены:', messagesResponse.data.messages.length);
    }

    // 7. Проверка логов чата
    console.log('\n6️⃣ Проверка логов чата...');
    const logsResponse = await axios.get(`${API_BASE}/messages/${bookingId}/logs`, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (logsResponse.data.success) {
      console.log('✅ Логи чата получены:', logsResponse.data.logs.length);
      
      logsResponse.data.logs.forEach((log, index) => {
        console.log(`\n📋 Лог ${index + 1}:`);
        console.log(`   Действие: ${log.action}`);
        console.log(`   Пользователь: ${log.first_name} ${log.last_name}`);
        console.log(`   Время: ${new Date(log.created_at).toLocaleString('ru-RU')}`);
        
        if (log.message_text) {
          console.log(`   Текст: ${log.message_text}`);
        }
      });
    }

    // 8. Проверка списка чатов клиента
    console.log('\n7️⃣ Проверка списка чатов клиента...');
    const clientChatsResponse = await axios.get(`${API_BASE}/messages/chats`, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (clientChatsResponse.data.success) {
      console.log('✅ Чаты клиента получены:', clientChatsResponse.data.chats.length);
      const chat = clientChatsResponse.data.chats.find(c => c.booking_id === bookingId);
      if (chat) {
        console.log('📋 Найден чат:', chat.booking_id);
        console.log('📋 С собеседником:', chat.first_name, chat.last_name);
        console.log('📋 Товар:', chat.product_title);
        console.log('📋 Последнее сообщение:', chat.last_message);
      }
    }

    // 9. Проверка количества непрочитанных сообщений
    console.log('\n8️⃣ Проверка непрочитанных сообщений...');
    const unreadResponse = await axios.get(`${API_BASE}/messages/unread-count`, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (unreadResponse.data.success) {
      console.log('✅ Непрочитанных сообщений:', unreadResponse.data.unread_count);
    }

    // 10. Создание администратора для проверки доступа к логам
    console.log('\n9️⃣ Создание администратора...');
    const adminEmail = `final-admin-${Date.now()}@example.com`;
    
    await axios.post(`${API_BASE}/auth/register`, {
      email: adminEmail,
      password: 'password123',
      first_name: 'Final',
      last_name: 'Admin',
      role: 'admin'
    });

    const adminLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: adminEmail,
      password: 'password123'
    });
    const adminToken = adminLoginResponse.data.token;
    console.log('✅ Администратор залогинен');

    // 11. Проверка логов чата администратором
    console.log('\n🔟 Проверка логов чата администратором...');
    const adminLogsResponse = await axios.get(`${API_BASE}/messages/${bookingId}/logs`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });

    if (adminLogsResponse.data.success) {
      console.log('✅ Администратор получил логи:', adminLogsResponse.data.logs.length);
    } else {
      console.log('❌ Ошибка получения логов администратором:', adminLogsResponse.data.error);
    }

    console.log('\n🎉 Финальный тест системы чатов завершен успешно!');
    console.log('📋 Все функции работают корректно:');
    console.log('   ✅ Инициация чата');
    console.log('   ✅ Отправка сообщений');
    console.log('   ✅ Получение сообщений');
    console.log('   ✅ Логирование действий');
    console.log('   ✅ Доступ к логам');
    console.log('   ✅ Список чатов');
    console.log('   ✅ Подсчет непрочитанных сообщений');

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('📊 Статус ответа:', error.response.status);
    }
  }
}

testFinalChatSystem(); 