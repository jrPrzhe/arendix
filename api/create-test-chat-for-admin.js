const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

// Тестовые данные
const clientCredentials = {
  email: 'client@example.com',
  password: 'client123'
};

const sellerCredentials = {
  email: 'seller@example.com',
  password: 'seller123'
};

async function createTestChatForAdmin() {
  console.log('🧪 Создание тестового чата для админ-панели\n');

  try {
    // 1. Вход клиента
    console.log('1️⃣ Вход клиента...');
    const clientLoginResponse = await axios.post(`${API_BASE}/auth/login`, clientCredentials);
    
    if (!clientLoginResponse.data.token) {
      console.log('❌ Ошибка входа клиента');
      return;
    }
    
    const clientToken = clientLoginResponse.data.token;
    console.log('✅ Клиент успешно вошел');

    // 2. Получение активного товара
    console.log('\n2️⃣ Поиск активного товара...');
    const productsResponse = await axios.get(`${API_BASE}/products`);
    
    if (!productsResponse.data.success || productsResponse.data.products.length === 0) {
      console.log('❌ Активные товары не найдены');
      return;
    }
    
    const activeProduct = productsResponse.data.products[0];
    console.log(`✅ Найден товар: ${activeProduct.title}`);

    // 3. Инициация чата
    console.log('\n3️⃣ Инициация чата...');
    const chatResponse = await axios.post(`${API_BASE}/messages/initiate/${activeProduct.id}`, {}, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });

    if (!chatResponse.data.success) {
      console.log(`❌ Ошибка инициации чата: ${chatResponse.data.error}`);
      return;
    }

    const bookingId = chatResponse.data.booking_id;
    console.log(`✅ Чат создан, ID бронирования: ${bookingId}`);

    // 4. Отправка сообщения от клиента
    console.log('\n4️⃣ Отправка сообщения от клиента...');
    const messageResponse = await axios.post(`${API_BASE}/messages/${bookingId}/messages`, {
      message_text: 'Здравствуйте! Интересует ваш товар. Можно ли узнать больше деталей?',
      message_type: 'text'
    }, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });

    if (messageResponse.data.success) {
      console.log('✅ Сообщение отправлено');
    } else {
      console.log(`❌ Ошибка отправки сообщения: ${messageResponse.data.error}`);
    }

    // 5. Вход продавца
    console.log('\n5️⃣ Вход продавца...');
    const sellerLoginResponse = await axios.post(`${API_BASE}/auth/login`, sellerCredentials);
    
    if (!sellerLoginResponse.data.token) {
      console.log('❌ Ошибка входа продавца');
      return;
    }
    
    const sellerToken = sellerLoginResponse.data.token;
    console.log('✅ Продавец успешно вошел');

    // 6. Отправка ответа от продавца
    console.log('\n6️⃣ Отправка ответа от продавца...');
    const replyResponse = await axios.post(`${API_BASE}/messages/${bookingId}/messages`, {
      message_text: 'Конечно! Рад помочь. Что именно вас интересует?',
      message_type: 'text'
    }, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });

    if (replyResponse.data.success) {
      console.log('✅ Ответ отправлен');
    } else {
      console.log(`❌ Ошибка отправки ответа: ${replyResponse.data.error}`);
    }

    // 7. Проверка логов
    console.log('\n7️⃣ Проверка логов...');
    const logsResponse = await axios.get(`${API_BASE}/messages/${bookingId}/logs`, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });

    if (logsResponse.data.success) {
      const logs = logsResponse.data.logs;
      console.log(`✅ Найдено логов: ${logs.length}`);
      logs.forEach((log, index) => {
        console.log(`   ${index + 1}. ${log.action} - ${log.first_name} ${log.last_name}`);
      });
    }

    console.log('\n🎉 Тестовый чат создан успешно!');
    console.log('💡 Теперь в админ-панели должны отображаться чаты и логи');

  } catch (error) {
    console.log('❌ Ошибка создания чата:', error.response?.data || error.message);
  }
}

createTestChatForAdmin(); 