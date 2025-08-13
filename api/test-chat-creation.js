const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

// Тестовые данные
const testData = {
  client: {
    email: 'client@test.com',
    password: 'password123',
    firstName: 'Test',
    lastName: 'Client'
  },
  seller: {
    email: 'seller@test.com',
    password: 'password123',
    firstName: 'Test',
    lastName: 'Seller'
  }
};

let clientToken = null;
let sellerToken = null;
let productId = null;
let bookingId = null;

async function registerUser(userData, role) {
  try {
    console.log(`📝 Регистрация ${role}...`);
    const response = await axios.post(`${API_BASE}/auth/register`, {
      email: userData.email,
      password: userData.password,
      first_name: userData.firstName,
      last_name: userData.lastName,
      role: role
    });
    
    if (response.data.success) {
      console.log(`✅ ${role} зарегистрирован`);
      return true;
    } else {
      console.log(`❌ Ошибка регистрации ${role}:`, response.data.error);
      return false;
    }
  } catch (error) {
    if (error.response?.data?.error?.includes('уже существует')) {
      console.log(`ℹ️ ${role} уже существует`);
      return true;
    }
    console.log(`❌ Ошибка регистрации ${role}:`, error.response?.data?.error || error.message);
    return false;
  }
}

async function loginUser(userData) {
  try {
    console.log(`🔐 Вход ${userData.email}...`);
    const response = await axios.post(`${API_BASE}/auth/login`, {
      email: userData.email,
      password: userData.password
    });
    
    if (response.data.success) {
      console.log(`✅ Вход выполнен успешно`);
      return response.data.token;
    } else {
      console.log(`❌ Ошибка входа:`, response.data.error);
      return null;
    }
  } catch (error) {
    console.log(`❌ Ошибка входа:`, error.response?.data?.error || error.message);
    return null;
  }
}

async function createProduct() {
  try {
    console.log('📦 Создание товара...');
    const response = await axios.post(`${API_BASE}/seller/products`, {
      title: 'Тестовый товар для чата',
      description: 'Описание тестового товара',
      price_per_day: 1000,
      deposit_amount: 5000,
      category_id: 1
    }, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    
    if (response.data.success) {
      console.log('✅ Товар создан:', response.data.product.id);
      return response.data.product.id;
    } else {
      console.log('❌ Ошибка создания товара:', response.data.error);
      return null;
    }
  } catch (error) {
    console.log('❌ Ошибка создания товара:', error.response?.data?.error || error.message);
    return null;
  }
}

async function createBooking() {
  try {
    console.log('📅 Создание бронирования...');
    const response = await axios.post(`${API_BASE}/bookings/draft`, {
      productId: productId,
      startDate: '2025-08-10',
      endDate: '2025-08-15',
      quantity: 1,
      notes: 'Тестовое бронирование'
    }, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    
    if (response.data.success) {
      console.log('✅ Бронирование создано:', response.data.booking.id);
      return response.data.booking.id;
    } else {
      console.log('❌ Ошибка создания бронирования:', response.data.error);
      return null;
    }
  } catch (error) {
    console.log('❌ Ошибка создания бронирования:', error.response?.data?.error || error.message);
    return null;
  }
}

async function initiateChat() {
  try {
    console.log('💬 Инициация чата...');
    const response = await axios.post(`${API_BASE}/messages/initiate/${productId}`, {}, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    
    if (response.data.success) {
      console.log('✅ Чат инициирован:', response.data.chat);
      return response.data.chat;
    } else {
      console.log('❌ Ошибка инициации чата:', response.data.error);
      return null;
    }
  } catch (error) {
    console.log('❌ Ошибка инициации чата:', error.response?.data?.error || error.message);
    return null;
  }
}

async function getChats() {
  try {
    console.log('📋 Получение списка чатов...');
    const response = await axios.get(`${API_BASE}/messages/chats`, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    
    if (response.data.success) {
      console.log('✅ Чаты получены:', response.data.chats);
      return response.data.chats;
    } else {
      console.log('❌ Ошибка получения чатов:', response.data.error);
      return [];
    }
  } catch (error) {
    console.log('❌ Ошибка получения чатов:', error.response?.data?.error || error.message);
    return [];
  }
}

async function getMessages(chatId) {
  try {
    console.log(`💬 Получение сообщений для чата ${chatId}...`);
    const response = await axios.get(`${API_BASE}/messages/${chatId}/messages`, {
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    
    if (response.data.success) {
      console.log('✅ Сообщения получены:', response.data.messages);
      return response.data.messages;
    } else {
      console.log('❌ Ошибка получения сообщений:', response.data.error);
      return [];
    }
  } catch (error) {
    console.log('❌ Ошибка получения сообщений:', error.response?.data?.error || error.message);
    return [];
  }
}

async function main() {
  console.log('🚀 Тестирование создания чатов...\n');

  // Шаг 1: Регистрация и вход пользователей
  console.log('📝 Шаг 1: Регистрация и вход пользователей');
  await registerUser(testData.client, 'client');
  await registerUser(testData.seller, 'seller');
  
  clientToken = await loginUser(testData.client);
  sellerToken = await loginUser(testData.seller);
  
  if (!clientToken || !sellerToken) {
    console.log('❌ Не удалось получить токены');
    return;
  }

  // Шаг 2: Создание товара
  console.log('\n📦 Шаг 2: Создание товара');
  productId = await createProduct();
  if (!productId) {
    console.log('❌ Не удалось создать товар');
    return;
  }

  // Шаг 3: Создание бронирования
  console.log('\n📅 Шаг 3: Создание бронирования');
  bookingId = await createBooking();
  if (!bookingId) {
    console.log('❌ Не удалось создать бронирование');
    return;
  }

  // Шаг 4: Проверка чатов после бронирования
  console.log('\n💬 Шаг 4: Проверка чатов после бронирования');
  const chatsAfterBooking = await getChats();
  
  if (chatsAfterBooking.length > 0) {
    console.log('✅ Чат создан автоматически при бронировании');
    const messages = await getMessages(chatsAfterBooking[0].chat_id);
    console.log(`📨 Количество сообщений в чате: ${messages.length}`);
  } else {
    console.log('❌ Чат не создан автоматически при бронировании');
  }

  // Шаг 5: Инициация чата через кнопку "Написать продавцу"
  console.log('\n💬 Шаг 5: Инициация чата через кнопку "Написать продавцу"');
  const chat = await initiateChat();
  if (chat) {
    console.log('✅ Чат инициирован через кнопку');
  }

  // Шаг 6: Финальная проверка чатов
  console.log('\n📋 Шаг 6: Финальная проверка чатов');
  const finalChats = await getChats();
  console.log(`📊 Общее количество чатов: ${finalChats.length}`);

  console.log('\n✅ Тестирование завершено!');
}

main().catch(console.error); 