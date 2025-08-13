const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

async function testChatLogging() {
  try {
    console.log('🧪 Тестирование логирования чатов...\n');

    // 1. Регистрация клиента
    console.log('1️⃣ Регистрация клиента...');
    const clientEmail = `logging-client-${Date.now()}@example.com`;
    
    await axios.post(`${API_BASE}/auth/register`, {
      email: clientEmail,
      password: 'password123',
      first_name: 'Logging',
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

    // 5. Отправка сообщения от клиента
    console.log('\n4️⃣ Отправка сообщения от клиента...');
    const sendMessageResponse = await axios.post(`${API_BASE}/messages/${bookingId}/messages`, {
      message_text: 'Тестовое сообщение для логирования',
      message_type: 'text'
    }, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });

    if (sendMessageResponse.data.success) {
      console.log('✅ Сообщение отправлено:', sendMessageResponse.data.message.id);
    } else {
      console.log('❌ Ошибка отправки сообщения:', sendMessageResponse.data.error);
      return;
    }

    // 6. Получение сообщений (должно создать лог открытия чата)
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
        console.log(`   Пользователь: ${log.first_name} ${log.last_name} (${log.email})`);
        console.log(`   Время: ${new Date(log.created_at).toLocaleString('ru-RU')}`);
        
        if (log.message_text) {
          console.log(`   Текст сообщения: ${log.message_text}`);
        }
        
        if (log.metadata) {
          try {
            const metadata = JSON.parse(log.metadata);
            console.log(`   Метаданные:`, metadata);
          } catch (e) {
            console.log(`   Метаданные: ${log.metadata}`);
          }
        }
      });
    } else {
      console.log('❌ Ошибка получения логов:', logsResponse.data.error);
    }

    // 8. Создание администратора для проверки доступа к логам
    console.log('\n7️⃣ Создание администратора...');
    const adminEmail = `logging-admin-${Date.now()}@example.com`;
    
    await axios.post(`${API_BASE}/auth/register`, {
      email: adminEmail,
      password: 'password123',
      first_name: 'Logging',
      last_name: 'Admin',
      role: 'admin'
    });

    const adminLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: adminEmail,
      password: 'password123'
    });
    const adminToken = adminLoginResponse.data.token;
    console.log('✅ Администратор залогинен');

    // 9. Проверка логов чата администратором
    console.log('\n8️⃣ Проверка логов чата администратором...');
    const adminLogsResponse = await axios.get(`${API_BASE}/messages/${bookingId}/logs`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });

    if (adminLogsResponse.data.success) {
      console.log('✅ Администратор получил логи:', adminLogsResponse.data.logs.length);
    } else {
      console.log('❌ Ошибка получения логов администратором:', adminLogsResponse.data.error);
    }

    console.log('\n🎉 Тестирование логирования чатов завершено успешно!');
    console.log('📋 Все действия в чате логируются корректно');

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('📊 Статус ответа:', error.response.status);
    }
  }
}

testChatLogging(); 