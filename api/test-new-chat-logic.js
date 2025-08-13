const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

// Тестовые данные
const testUsers = {
  client: {
    email: 'client@test.com',
    password: 'password123',
    role: 'client'
  },
  seller: {
    email: 'seller@test.com', 
    password: 'password123',
    role: 'seller'
  }
};

let clientToken, sellerToken;
let clientId, sellerId;
let product1Id, product2Id, product3Id;

async function registerUser(userData) {
  try {
    const response = await axios.post(`${API_BASE}/auth/register`, userData);
    console.log(`✅ Пользователь ${userData.email} зарегистрирован:`, response.data.success);
    return response.data.user;
  } catch (error) {
    if (error.response?.data?.message?.includes('уже существует')) {
      console.log(`ℹ️ Пользователь ${userData.email} уже существует`);
      return null;
    }
    console.error(`❌ Ошибка регистрации ${userData.email}:`, error.response?.data);
    return null;
  }
}

async function loginUser(userData) {
  try {
    const response = await axios.post(`${API_BASE}/auth/login`, {
      email: userData.email,
      password: userData.password
    });
    console.log(`✅ Пользователь ${userData.email} вошел в систему`);
    return response.data.token;
  } catch (error) {
    console.error(`❌ Ошибка входа ${userData.email}:`, error.response?.data);
    return null;
  }
}

async function createProduct(token, productData) {
  try {
    const response = await axios.post(`${API_BASE}/seller/products`, productData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`✅ Товар "${productData.title}" создан`);
    return response.data.product.id;
  } catch (error) {
    console.error(`❌ Ошибка создания товара "${productData.title}":`, error.response?.data);
    return null;
  }
}

async function initiateChat(token, productId) {
  try {
    const response = await axios.post(`${API_BASE}/messages/initiate/${productId}`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`✅ Чат инициирован для товара ${productId}:`, response.data.chat);
    return response.data.chat;
  } catch (error) {
    console.error(`❌ Ошибка инициации чата для товара ${productId}:`, error.response?.data);
    return null;
  }
}

async function getChats(token) {
  try {
    const response = await axios.get(`${API_BASE}/messages/chats`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`✅ Список чатов получен:`, response.data.chats);
    return response.data.chats;
  } catch (error) {
    console.error(`❌ Ошибка получения чатов:`, error.response?.data);
    return [];
  }
}

async function sendMessage(token, chatId, message, bookingId = null) {
  try {
    const messageData = {
      message_text: message,
      message_type: 'text'
    };
    
    if (bookingId) {
      messageData.booking_id = bookingId;
    }
    
    const response = await axios.post(`${API_BASE}/messages/${chatId}/messages`, messageData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`✅ Сообщение отправлено:`, response.data.message);
    return response.data.message;
  } catch (error) {
    console.error(`❌ Ошибка отправки сообщения:`, error.response?.data);
    return null;
  }
}

async function getMessages(token, chatId) {
  try {
    const response = await axios.get(`${API_BASE}/messages/${chatId}/messages`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`✅ Сообщения получены:`, response.data.messages.length, 'сообщений');
    return response.data.messages;
  } catch (error) {
    console.error(`❌ Ошибка получения сообщений:`, error.response?.data);
    return [];
  }
}

async function main() {
  console.log('🚀 Тестирование новой логики чатов...\n');

  // 1. Регистрация и вход пользователей
  console.log('📝 Шаг 1: Регистрация и вход пользователей');
  await registerUser(testUsers.client);
  await registerUser(testUsers.seller);
  
  clientToken = await loginUser(testUsers.client);
  sellerToken = await loginUser(testUsers.seller);
  
  if (!clientToken || !sellerToken) {
    console.error('❌ Не удалось войти в систему');
    return;
  }

  // 2. Создание товаров
  console.log('\n📦 Шаг 2: Создание товаров');
  const products = [
    { title: 'Велосипед горный', description: 'Отличный горный велосипед', price_per_day: 500 },
    { title: 'Самокат электрический', description: 'Быстрый электрический самокат', price_per_day: 300 },
    { title: 'Ролики детские', description: 'Безопасные детские ролики', price_per_day: 200 }
  ];

  product1Id = await createProduct(sellerToken, products[0]);
  product2Id = await createProduct(sellerToken, products[1]);
  product3Id = await createProduct(sellerToken, products[2]);

  if (!product1Id || !product2Id || !product3Id) {
    console.error('❌ Не удалось создать товары');
    return;
  }

  // 3. Инициация чатов для разных товаров
  console.log('\n💬 Шаг 3: Инициация чатов для разных товаров');
  
  const chat1 = await initiateChat(clientToken, product1Id);
  const chat2 = await initiateChat(clientToken, product2Id);
  const chat3 = await initiateChat(clientToken, product3Id);

  if (!chat1 || !chat2 || !chat3) {
    console.error('❌ Не удалось инициировать чаты');
    return;
  }

  // 4. Проверяем, что все чаты имеют одинаковый chat_id
  console.log('\n🔍 Шаг 4: Проверка chat_id');
  console.log(`Chat 1 (товар ${product1Id}): chat_id = ${chat1.chat_id}`);
  console.log(`Chat 2 (товар ${product2Id}): chat_id = ${chat2.chat_id}`);
  console.log(`Chat 3 (товар ${product3Id}): chat_id = ${chat3.chat_id}`);

  if (chat1.chat_id === chat2.chat_id && chat2.chat_id === chat3.chat_id) {
    console.log('✅ Все чаты имеют одинаковый chat_id - логика работает правильно!');
  } else {
    console.log('❌ Chat_id различаются - логика работает неправильно!');
  }

  // 5. Получаем список чатов
  console.log('\n📋 Шаг 5: Получение списка чатов');
  const chats = await getChats(clientToken);
  
  if (chats.length > 0) {
    const chat = chats[0];
    console.log(`Найден чат с ${chat.first_name} ${chat.last_name}`);
    console.log(`Количество бронирований: ${chat.total_bookings}`);
    console.log(`Chat ID: ${chat.chat_id}`);
  }

  // 6. Отправляем сообщения
  console.log('\n💬 Шаг 6: Отправка сообщений');
  const chatId = chat1.chat_id;
  
  await sendMessage(clientToken, chatId, 'Привет! Интересует первый товар', chat1.booking_id);
  await sendMessage(clientToken, chatId, 'А что насчет второго товара?', chat2.booking_id);
  await sendMessage(clientToken, chatId, 'И третий товар тоже интересен', chat3.booking_id);

  // 7. Получаем все сообщения
  console.log('\n📨 Шаг 7: Получение всех сообщений');
  const messages = await getMessages(clientToken, chatId);
  
  console.log(`Всего сообщений: ${messages.length}`);
  messages.forEach((msg, index) => {
    console.log(`${index + 1}. [${msg.product_title}] ${msg.message_text}`);
  });

  console.log('\n✅ Тестирование завершено!');
}

main().catch(console.error); 